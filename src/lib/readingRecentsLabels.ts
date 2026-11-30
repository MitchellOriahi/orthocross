type Labels = { recents: string; reading: string; show: string; empty: string };
const labels: Record<string, Labels> = {
  en: { recents: 'Recents', reading: 'Reading', show: 'Show Reading Recents', empty: 'No recent reading yet' },
  es: { recents: 'Recientes', reading: 'Lectura', show: 'Mostrar lecturas recientes', empty: 'Aún no hay lecturas recientes' },
  fr: { recents: 'Récents', reading: 'Lecture', show: 'Afficher les lectures récentes', empty: 'Aucune lecture récente' },
  pt: { recents: 'Recentes', reading: 'Leitura', show: 'Mostrar leituras recentes', empty: 'Ainda não há leituras recentes' },
  el: { recents: 'Πρόσφατα', reading: 'Ανάγνωση', show: 'Εμφάνιση πρόσφατων αναγνώσεων', empty: 'Δεν υπάρχουν ακόμη πρόσφατες αναγνώσεις' },
  ru: { recents: 'Недавние', reading: 'Чтение', show: 'Показывать недавнее чтение', empty: 'Недавнего чтения пока нет' },
  uk: { recents: 'Нещодавні', reading: 'Читання', show: 'Показувати нещодавнє читання', empty: 'Нещодавнього читання ще немає' },
  ro: { recents: 'Recente', reading: 'Lectură', show: 'Afișează lecturile recente', empty: 'Nu există încă lecturi recente' },
  sr: { recents: 'Недавно', reading: 'Читање', show: 'Прикажи недавна читања', empty: 'Још нема недавних читања' },
  bg: { recents: 'Скорошни', reading: 'Четене', show: 'Показване на скорошни четения', empty: 'Все още няма скорошни четения' },
  ar: { recents: 'الأخيرة', reading: 'القراءة', show: 'عرض القراءات الأخيرة', empty: 'لا توجد قراءات حديثة بعد' },
  he: { recents: 'אחרונים', reading: 'קריאה', show: 'הצג קריאות אחרונות', empty: 'אין עדיין קריאות אחרונות' },
  hy: { recents: 'Վերջինները', reading: 'Ընթերցանություն', show: 'Ցուցադրել վերջին ընթերցումները', empty: 'Վերջին ընթերցումներ դեռ չկան' },
  ka: { recents: 'ბოლო', reading: 'კითხვა', show: 'ბოლო წაკითხულის ჩვენება', empty: 'ბოლო წაკითხული ჯერ არ არის' },
  ml: { recents: 'സമീപകാലം', reading: 'വായന', show: 'സമീപകാല വായനകൾ കാണിക്കുക', empty: 'സമീപകാല വായനകൾ ഇതുവരെ ഇല്ല' },
  am: { recents: 'የቅርብ ጊዜ', reading: 'ንባብ', show: 'የቅርብ ጊዜ ንባቦችን አሳይ', empty: 'እስካሁን የቅርብ ጊዜ ንባብ የለም' },
  ti: { recents: 'ናይ ቀረባ ግዜ', reading: 'ንባብ', show: 'ናይ ቀረባ ግዜ ንባባት ኣርእይ', empty: 'ክሳብ ሕጂ ናይ ቀረባ ግዜ ንባብ የለን' },
};
export const readingRecentsLabels = (language: string): Labels => labels[language] ?? labels.en;