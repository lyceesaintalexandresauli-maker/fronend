export const staffPhotos = [
  { name: "bonette", path: "/assets/img/staff/1778158871261_Bonette.jpg" },
  { name: "karenzi", path: "/assets/img/staff/1778341059780_Karenzi.jpg" },
  { name: "claude", path: "/assets/img/staff/1778341527566_Claude.jpg" },
  { name: "fidele", path: "/assets/img/staff/1778341677631_Fidele.jpg" },
  { name: "clever", path: "/assets/img/staff/1778341924128_Clever.jpg" },
  { name: "antoin", path: "/assets/img/staff/1778341995367_Antoin.jpg" },
  { name: "emile", path: "/assets/img/staff/1778342075294_Emile.jpg" },
  { name: "anastase", path: "/assets/img/staff/1778342107124_Anastase.jpg" },
  { name: "new", path: "/assets/img/staff/1778342290123_New.jpg" },
  { name: "venutsie", path: "/assets/img/staff/1778342377875_Venutsie.jpg" },
  { name: "louise", path: "/assets/img/staff/1778342442371_Louise.jpg" },
  { name: "kwizera", path: "/assets/img/staff/1778342603322_kwizera.jpg" },
  { name: "niyonzima", path: "/assets/img/staff/1778342944235_Niyonzima.jpg" },
  { name: "eraste", path: "/assets/img/staff/1778342985512_Eraste.jpg" },
  { name: "cecile", path: "/assets/img/staff/1778343316617_Cecile.jpg" },
  { name: "musafiri", path: "/assets/img/staff/1778343351858_Musafiri.jpg" },
  { name: "muvara", path: "/assets/img/staff/1778343405794_Muvara.jpg" },
  { name: "muvara", path: "/assets/img/staff/1778343482407_Muvara.jpg" },
  { name: "pascal", path: "/assets/img/staff/1778343971938_Pascal.jpg" },
  { name: "venutsie", path: "/assets/img/staff/1778344290344_Venutsie.jpg" },
  { name: "xavier", path: "/assets/img/staff/1778344881895_xavier.jpg" },
  { name: "musigi", path: "/assets/img/staff/1778344935900_Musigi.jpg" },
  { name: "niyonzima", path: "/assets/img/staff/1778345044643_Niyonzima.jpg" },
  { name: "eraste", path: "/assets/img/staff/1778345108299_Eraste.jpg" },
  { name: "claude", path: "/assets/img/staff/rex-8785.jpg" },
  { name: "xavier", path: "/assets/img/staff/rex-8786.jpg" },
  { name: "eraste", path: "/assets/img/staff/rex-8788.jpg" },
];

const schoolStaffEmail = "lyceesaintalexandresauli@gmail.com";

export const localStaffProfiles = staffPhotos
  .map(({ name, path }, index) => ({
    id: `local-${index}`,
    name: `${name.charAt(0).toUpperCase()}${name.slice(1)}`,
    position: "Teacher",
    email: schoolStaffEmail,
    image_path: path,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));
