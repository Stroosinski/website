/**
 * Skrypt do arkusza Google - zapisuje pobrania prezentacji (licznik ze strony).
 *
 * Jak podłączyć (jednorazowo):
 *  1. Utwórz nowy arkusz Google, np. "STOLMAR - pobrania prezentacji".
 *  2. W arkuszu: Rozszerzenia -> Apps Script. Usuń przykładowy kod, wklej ten plik.
 *  3. Poniżej w SECRET wpisz dowolne hasło (to samo trafi do Vercela jako
 *     DECK_SHEET_SECRET). Zapisz (ikona dyskietki).
 *  4. Wdróż -> Nowe wdrożenie -> typ "Aplikacja internetowa":
 *       Wykonaj jako: Ja
 *       Kto ma dostęp: Każdy
 *     Kliknij Wdróż i zezwól na dostęp do arkusza.
 *  5. Skopiuj adres aplikacji (kończy się na /exec) - trafi do Vercela jako
 *     DECK_SHEET_URL.
 *
 * Adres IP do arkusza nie trafia - strona go nie przekazuje.
 */

const SECRET = 'WPISZ-TUTAJ-HASLO';
const SHEET_NAME = 'Pobrania';
const HEADERS = ['Data i godzina', 'Kraj', 'Kod kraju', 'Region', 'Miasto', 'Język pliku', 'Strona'];

function doPost(e) {
  let data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return ContentService.createTextOutput('bad request');
  }
  if (!data || data.secret !== SECRET) {
    return ContentService.createTextOutput('forbidden');
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME, 0);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }

  const clean = (v) => String(v || '').slice(0, 100);
  sheet.appendRow([
    data.date ? new Date(data.date) : new Date(),
    clean(data.country),
    clean(data.countryCode),
    clean(data.region),
    clean(data.city),
    clean(data.lang),
    clean(data.page),
  ]);

  return ContentService.createTextOutput('ok');
}
