export const AFRICA_AID_PERCENT = 10;
export const AFRICA_AID_THRESHOLD = 10;

export const AFRICA_AID_MESSAGE =
  "10% of donations $10 and above go towards helping save Christians facing targeted violence across Africa.";

export const qualifiesForAfricaAid = (amount: number): boolean =>
  Number.isFinite(amount) && amount >= AFRICA_AID_THRESHOLD;

export interface AfricaCrisisCountry {
  id: string;
  name: string;
  summary: string;
}

export const AFRICA_CRISIS_COUNTRIES: readonly AfricaCrisisCountry[] = [
  {
    id: "nigeria",
    name: "Nigeria",
    summary:
      "More Christians are killed for their faith in Nigeria than in all other countries combined. Armed extremist groups—including Boko Haram, Islamic State West Africa Province, and militant raiders—frequently attack Christian farming communities across the north and Middle Belt. Thousands of believers have been killed or abducted, churches and homes have been burned, and millions have been driven from their land.",
  },
  {
    id: "drc",
    name: "Democratic Republic of the Congo",
    summary:
      "In eastern provinces such as North Kivu and Ituri, the Allied Democratic Forces—affiliated with the Islamic State—regularly raid Christian villages, funerals, and churches. Hundreds of believers have been massacred in coordinated assaults, with many others abducted and entire villages burned. Ongoing armed conflict leaves rural Christian communities with little protection.",
  },
  {
    id: "burkina-faso",
    name: "Burkina Faso",
    summary:
      "Jihadist insurgencies linked to Al-Qaeda and the Islamic State have seized large swathes of the country and actively target Christian communities. Militants have attacked churches during worship, killed believers and clergy, and issued ultimatums forcing Christians to flee or renounce their faith. Hundreds of churches have been forced to close and vast numbers of families are displaced.",
  },
  {
    id: "sudan",
    name: "Sudan",
    summary:
      "Amid a devastating civil war, Christians face deadly crossfire, targeted violence, and widespread looting. Churches and church compounds have been bombed, burned, or occupied by armed fighters, and believers have been killed or harassed because of their faith. Millions of Sudanese civilians, including large Christian communities, have fled into displacement camps.",
  },
  {
    id: "mozambique",
    name: "Mozambique",
    summary:
      "In the northern province of Cabo Delgado and neighboring areas, Islamic State-affiliated insurgents carry out brutal raids on Christian towns and villages. Fighters have killed civilians, burned churches and homes, and abducted residents during attacks on rural parishes. Hundreds of thousands of people have been forced to flee their homes.",
  },
  {
    id: "mali",
    name: "Mali",
    summary:
      "Armed extremist groups controlling much of northern and central Mali target Christian villages, church leaders, and places of worship. Believers face killings, kidnappings, and threats if they gather openly to pray or refuse extremist demands. Many congregations have been displaced or forced to worship quietly for their own safety.",
  },
  {
    id: "central-african-republic",
    name: "Central African Republic",
    summary:
      "Outside the capital, armed militias and rebel factions continue to terrorize civilians in unstable regions. Christian communities, churches, and church leaders who advocate for peace have suffered deadly raids, killings, and the destruction of places of worship. Thousands of families remain displaced and vulnerable to recurring attacks.",
  },
  {
    id: "cameroon",
    name: "Cameroon",
    summary:
      "In Cameroon's Far North region, Boko Haram and Islamic State fighters regularly cross the border to raid Christian villages, killing believers, abducting women and children, and burning homes and churches. In the English-speaking regions, church communities and clergy have also suffered kidnappings and killings amid ongoing armed conflict.",
  },
  {
    id: "niger",
    name: "Niger",
    summary:
      "Militant groups linked to Al-Qaeda and the Islamic State operate across border regions in western and southeastern Niger, raiding rural Christian villages and attacking believers. Churches have been burned and families forced to abandon their farms and homes under constant threat of violence and abduction.",
  },
  {
    id: "somalia",
    name: "Somalia",
    summary:
      "The extremist group al-Shabaab controls large parts of the country and openly vows to eradicate Christianity from Somalia. Christians—nearly all of whom are converts—face immediate execution if their faith is discovered, forcing believers to live and pray completely in secret under extreme danger.",
  },
  {
    id: "ethiopia",
    name: "Ethiopia",
    summary:
      "Despite Ethiopia's ancient Orthodox Christian heritage, believers in several regions—especially parts of Oromia and southern and eastern areas—have suffered deadly attacks by armed militants and mobs. Christians have been killed, historic and rural churches have been burned, and families have been forced to flee during waves of targeted unrest.",
  },
];