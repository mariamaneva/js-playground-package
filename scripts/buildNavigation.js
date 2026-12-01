const dirTree = require("directory-tree");
const p = require("path");
const fs = require("fs");
const chalk = require("chalk");

const sectionsPath = p.join(__dirname, "..", "..", "..", "..", "sections");
const navFilePath = p.join(
  __dirname,
  "..",
  "..",
  "..",
  "..",
  "nav.generated.js"
);

const nodeCallback = (item, _path) => {
  const { path } = item;
  const baseName = p.parse(path).name;
  const relativePath = path.replace(sectionsPath, "");
  const namespace = relativePath.replace(/\.(js|ts)$/g, "");
  item.id = namespace.split(/[\\\/]/).join("");
  item.name = baseName.replaceAll("_", " ");
  // if it's a file
  if (!!p.extname(path)) {
    item.load = `./sections${relativePath.replaceAll("\\", "/")}`;
  }
  delete item.path;
};

const makeIdsUnique = (items) => {
  const reservedIds = new Set();
  const usedIds = new Set();
  const collectIds = (entries) => {
    entries.forEach((entry) => {
      reservedIds.add(entry.id);
      if (entry.children) collectIds(entry.children);
    });
  };
  const updateEntries = (entries) => {
    const fileNames = new Map();
    entries.forEach((entry) => {
      if (entry.load) {
        fileNames.set(entry.name, (fileNames.get(entry.name) || 0) + 1);
      }
    });
    entries.forEach((entry) => {
      if (entry.load && fileNames.get(entry.name) > 1) {
        entry.name += p.extname(entry.load);
      }
      const baseId = entry.id;
      if (usedIds.has(baseId)) {
        const suffix = entry.load ? p.extname(entry.load).slice(1) : "folder";
        let candidate = `${baseId}-${suffix}`;
        let number = 2;
        while (usedIds.has(candidate) || reservedIds.has(candidate)) {
          candidate = `${baseId}-${suffix}-${number++}`;
        }
        entry.id = candidate;
      }
      usedIds.add(entry.id);
      if (entry.children) updateEntries(entry.children);
    });
  };
  collectIds(items);
  updateEntries(items);
};

module.exports = () => {
  const navTree = dirTree(
    sectionsPath,
    { extensions: /\.(js|ts)$/ },
    nodeCallback,
    nodeCallback
  );

  makeIdsUnique(navTree.children);
  const imports = [];
  const addImports = (entries) => {
    entries.forEach((entry) => {
      if (entry.load) {
        entry.code = `section${imports.length}`;
        imports.push(`import ${entry.code} from ${JSON.stringify(entry.load)};`);
        delete entry.load;
      }
      if (entry.children) addImports(entry.children);
    });
  };
  addImports(navTree.children);
  const navString = JSON.stringify(navTree.children, null, 2).replace(
    /"code": "(section\d+)"/g,
    '"code": $1'
  );
  const navContent = `${imports.join("\n")}\n\nexport default ${navString};\n`;

  fs.writeFile(navFilePath, navContent, "utf8", (err) => {
    if (err) throw ("Error crating nav file", err);
    console.log(
      chalk.bold.greenBright("Navigation config file successfully updated!")
    );
  });
};
