package TalentMatchAI.work;

import TalentMatchAI.common.exception.InvalidRequestException;
import java.util.*;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.springframework.web.multipart.MultipartFile;

final class Documents {
  static String read(MultipartFile file, boolean vacancy) {
    String name = Objects.toString(file.getOriginalFilename(), "").toLowerCase(Locale.ROOT);
    if (file.isEmpty() || file.getSize() > 5242880) throw bad();
    String text;
    try (var stream = file.getInputStream()) {
      if (name.endsWith(".pdf")) {
        try (var pdf = Loader.loadPDF(stream.readAllBytes())) {
          if (pdf.getNumberOfPages() > 40 || !pdf.getCurrentAccessPermission().canExtractContent())
            throw bad();
          text = new PDFTextStripper().getText(pdf);
        }
      } else if (name.endsWith(".docx")) {
        try (var doc = new XWPFDocument(stream);
            var extractor = new XWPFWordExtractor(doc)) {
          text = extractor.getText();
        }
      } else if (vacancy && name.endsWith(".xlsx")) {
        try (var book = new XSSFWorkbook(stream)) {
          StringBuilder result = new StringBuilder();
          DataFormatter fmt = new DataFormatter(Locale.ENGLISH);
          fmt.setUseCachedValuesForFormulaCells(true);
          for (var sheet : book) {
            if (book.isSheetHidden(book.getSheetIndex(sheet))
                || book.isSheetVeryHidden(book.getSheetIndex(sheet))) continue;
            for (var row : sheet) {
              if (row.getZeroHeight()) continue;
              for (var cell : row) {
                if (sheet.isColumnHidden(cell.getColumnIndex())) continue;
                String value = fmt.formatCellValue(cell).strip();
                if (!value.isBlank()) result.append(value).append('\t');
                if (result.length() > 60000) throw bad();
              }
              result.append('\n');
            }
          }
          text = result.toString();
        }
      } else throw bad();
    } catch (Exception e) {
      throw bad();
    }
    text = text.replace("\0", "").strip();
    if (text.isBlank() || text.length() > 60000) throw bad();
    return text;
  }

  private static InvalidRequestException bad() {
    return new InvalidRequestException(
        "Use a readable text PDF (up to 40 pages), DOCX or RRF spreadsheet. Limit 5 MB and 60,000"
            + " characters. Scans require OCR first.");
  }
}
