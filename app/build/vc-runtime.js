// Roda no electron-builder (afterPack), antes de montar o instalador.
// O mediasoup-worker.exe precisa das DLLs do Visual C++. Num PC sem elas o servidor não liga
// (código 3221225781 = 0xC0000135, DLL não encontrada), então elas vão ao lado dele.
const fs = require("fs"), path = require("path");
const DLLS = ["msvcp140.dll", "vcruntime140.dll", "vcruntime140_1.dll"];

const linker = (b) => { const o = b.readUInt32LE(0x3c) + 24; return [b[o + 2], b[o + 3]]; };   // versão do compilador, no cabeçalho do .exe
const version = (b) => {
  const i = b.indexOf(Buffer.from([0xbd, 0x04, 0xef, 0xfe]));   // VS_FIXEDFILEINFO
  return i < 0 ? [0, 0] : [b.readUInt16LE(i + 10), b.readUInt16LE(i + 8)];
};

exports.default = async ({ appOutDir }) => {
  const dir = path.join(appOutDir, "resources", "app.asar.unpacked", "node_modules", "mediasoup", "worker", "out", "Release");
  const need = linker(fs.readFileSync(path.join(dir, "mediasoup-worker.exe")));
  for (const name of DLLS) {
    const from = path.join(process.env.SystemRoot || "C:\\Windows", "System32", name);
    if (!fs.existsSync(from)) throw new Error(`falta ${name} neste PC: instale o Visual C++ Redistributable x64 antes de gerar o instalador`);
    const data = fs.readFileSync(from), have = version(data);
    // a DLL não pode ser mais velha que o compilador do worker
    if (have[0] < need[0] || (have[0] === need[0] && have[1] < need[1])) throw new Error(`${name} é ${have.join(".")} e o mediasoup-worker pede ${need.join(".")}: atualize o Visual C++ Redistributable x64`);
    fs.writeFileSync(path.join(dir, name), data);
    console.log(`  • Visual C++ ao lado do mediasoup-worker: ${name} ${have.join(".")} (pede ${need.join(".")})`);
  }
};
