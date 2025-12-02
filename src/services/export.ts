import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

export interface ExportData {
  [key: string]: string | number | boolean | undefined;
}

export const exportService = {
  // Excel 파일로 내보내기
  async exportToExcel(data: ExportData[], filename: string): Promise<void> {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');

    // 열 너비 자동 조정
    const maxWidths: { [key: string]: number } = {};
    data.forEach((row) => {
      Object.entries(row).forEach(([key, value]) => {
        const length = String(value || '').length;
        maxWidths[key] = Math.max(maxWidths[key] || key.length, length);
      });
    });

    worksheet['!cols'] = Object.keys(maxWidths).map((key) => ({
      wch: Math.min(maxWidths[key] + 2, 50),
    }));

    const excelBuffer = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array',
    });

    const blob = new Blob([excelBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    saveAs(blob, filename);
  },

  // CSV 파일로 내보내기
  async exportToCSV(data: ExportData[], filename: string): Promise<void> {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const csv = XLSX.utils.sheet_to_csv(worksheet);

    // UTF-8 BOM 추가 (한글 호환성)
    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8',
    });

    saveAs(blob, filename);
  },

  // 텍스트 파일로 내보내기
  async exportToText(content: string, filename: string): Promise<void> {
    const blob = new Blob([content], {
      type: 'text/plain;charset=utf-8',
    });

    saveAs(blob, filename);
  },

  // JSON 파일로 내보내기
  async exportToJSON<T>(data: T, filename: string): Promise<void> {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json;charset=utf-8',
    });

    saveAs(blob, filename);
  },

  // 생활기록부 일괄 내보내기
  async exportRecordsBatch(
    records: {
      studentNumber: number;
      studentName: string;
      recordType: string;
      content: string;
      characterCount: number;
    }[],
    filename: string
  ): Promise<void> {
    const data = records.map((r) => ({
      번호: r.studentNumber,
      이름: r.studentName,
      기록유형: r.recordType,
      내용: r.content,
      글자수: r.characterCount,
    }));

    await this.exportToExcel(data, filename);
  },

  // NEIS 붙여넣기 형식으로 포맷
  formatForNEIS(content: string): string {
    // 불필요한 공백 제거
    return content
      .replace(/\s+/g, ' ')
      .replace(/\n/g, ' ')
      .trim();
  },
};
