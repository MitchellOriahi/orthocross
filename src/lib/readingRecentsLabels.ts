type Labels = { recents: string; reading: string; show: string; empty: string; all: string };
const labels: Record<string, Labels> = {
  en: { recents: 'Recents', reading: 'Reading', show: 'Show Reading Recents', empty: 'No recent reading yet', all: 'View all' },
  es: { recents: 'Recientes', reading: 'Lectura', show: 'Mostrar lecturas recientes', empty: 'Aún no hay lecturas recientes', all: 'Ver todo' },
  fr: { recents: 'Récents', reading: 'Lecture', show: 'Afficher les lectures récentes', empty: 'Aucune lecture récente', all: 'Tout afficher' },
  pt: { recents: 'Recentes', reading: 'Leitura', show: 'Mostrar leituras recentes', empty: 'Ainda não há leituras recentes', all: 'Ver tudo' },
  el: { recents: 'Πρόσφατα', reading: 'Ανάγνωση', show: 'Εμφάνιση πρόσφατων αναγνώσεων', empty: 'Δεν υπάρχουν ακόμη πρόσφατες αναγνώσεις', all: 'Προβολή όλων' },
  ru: { recents: 'Недавние', reading: 'Чтение', show: 'Показывать недавнее чтение', empty: 'Недавнего чтения пока нет', all: 'Показать все' },
  uk: { recents: 'Нещодавні', reading: 'Читання', show: 'Показувати нещодавнє читання', empty: 'Нещодавнього читання ще немає', all: 'Показати всі' },
  ro: { recents: 'Recente', reading: 'Lectură', show: 'Afișează lecturile recente', empty: 'Nu există încă lecturi recente', all: 'Vezi toate' },
  sr: { recents: 'Недавно', reading: 'Читање', show: 'Прикажи недавна читања', empty: 'Још нема недавних читања', all: 'Прикажи све' },
  bg: { recents: 'Скорошни', reading: 'Четене', show: 'Показване на скорошни четения', empty: 'Все още няма скорошни четения', all: 'Виж всички' },
  ar: { recents: 'الأخيرة', reading: 'القراءة', show: 'عرض القراءات الأخيرة', empty: 'لا توجد قراءات حديثة بعد', all: 'عرض الكل' },
  he: { recents: 'אחרונים', reading: 'קריאה', show: 'הצג קריאות אחרונות', empty: 'אין עדיין קריאות אחרונות', all: 'הצג הכול' },
  hy: { recents: 'Վերջինները', reading: 'Ընթերցանություն', show: 'Ցուցադրել վերջին ընթերցումները', empty: 'Վերջին ընթերցումներ դեռ չկան', all: 'Դիտել բոլորը' },
  ka: { recents: 'ბოლო', reading: 'კითხვა', show: 'ბოლო წაკითხულის ჩვენება', empty: 'ბოლო წაკითხული ჯერ არ არის', all: 'ყველას ნახვა' },
  ml: { recents: 'സമീപകാലം', reading: 'വായന', show: 'സമീപകാല വായനകൾ കാണിക്കുക', empty: 'സമീപകാല വായനകൾ ഇതുവരെ ഇല്ല', all: 'എല്ലാം കാണുക' },
  am: { recents: 'የቅርብ ጊዜ', reading: 'ንባብ', show: 'የቅርብ ጊዜ ንባቦችን አሳይ', empty: 'እስካሁን የቅርብ ጊዜ ንባብ የለም', all: 'ሁሉንም አሳይ' },
  ti: { recents: 'ናይ ቀረባ ግዜ', reading: 'ንባብ', show: 'ናይ ቀረባ ግዜ ንባባት ኣርእይ', empty: 'ክሳብ ሕጂ ናይ ቀረባ ግዜ ንባብ የለን', all: 'ኩሉ ኣርእይ' },
};
export const readingRecentsLabels = (language: string): Labels => labels[language] ?? labels.en;
