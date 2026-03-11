const csv = require('csv-parser');
const xlsx = require('xlsx');
const stream = require('stream');

const parseFile = async (buffer, filename) => {
  const ext = filename.split('.').pop().toLowerCase();

  if (ext === 'csv') {
    return new Promise((resolve, reject) => {
      const results = [];
      const bufferStream = new stream.PassThrough();
      bufferStream.end(buffer);

      bufferStream
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', () => resolve(results))
        .on('error', (error) => reject(error));
    });
  } else if (ext === 'xlsx' || ext === 'xls') {
    try {
      const workbook = xlsx.read(buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const data = xlsx.utils.sheet_to_json(sheet);
      return data;
    } catch (error) {
       throw new Error(`Excel parsing error: ${error.message}`);
    }
  } else {
    throw new Error('Unsupported file extension');
  }
};

module.exports = { parseFile };
