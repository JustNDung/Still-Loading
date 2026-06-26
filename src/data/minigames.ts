import { MiniGameId } from "../types/game";

export interface MiniGameDefinition {
  id: MiniGameId;
  name: string;
  description: string;
}

export interface PopupDefinition {
  id: string;
  title: string;
  message: string;
  isRealError: boolean;
}

export const miniGameDefinitions: MiniGameDefinition[] = [
  {
    id: "cache-cleaner",
    name: "Cache Cleaner",
    description: "Click file rác trước khi cache phình lên như deadline.",
  },
  {
    id: "feed-ram",
    name: "Feed RAM",
    description: "Chọn lượng RAM vừa đủ để pet không đói hoặc overclock.",
  },
  {
    id: "popup-exorcism",
    name: "Popup Exorcism",
    description: "Đóng popup lỗi thật, né popup dụ dỗ rất đáng nghi.",
  },
];

export const garbageFileNames = [
  "final_final_v7.docx",
  "bug_khong_phai_bug.txt",
  "screenshot_de_lam_gi.png",
  "unity_crash_memory.log",
  "idea_vo_tri_nhung_hay.md",
  "motivation_low_battery.mp3",
  "old_homework.zip",
  "deadline.exe",
  "why_am_i_here.tmp",
];

export const ramFeedOptions = [18, 32, 46, 62, 78];

export const popupDefinitions: PopupDefinition[] = [
  {
    id: "real-stack-overflow",
    title: "System Error",
    message: "Unhandled PromiseRejection: pet forgot why it was spinning.",
    isRealError: true,
  },
  {
    id: "real-null-mood",
    title: "Runtime Warning",
    message: "Mood pointer is null but still emotionally available.",
    isRealError: true,
  },
  {
    id: "real-cache-scream",
    title: "Cache Alert",
    message: "Temporary files are forming a small committee.",
    isRealError: true,
  },
  {
    id: "fake-boost",
    title: "FREE BOOST",
    message: "Click here to instantly become 100% trustworthy.",
    isRealError: false,
  },
  {
    id: "fake-ram",
    title: "Totally Safe RAM",
    message: "Download 64GB emotional RAM. No consequences.",
    isRealError: false,
  },
  {
    id: "fake-prize",
    title: "Congratulations",
    message: "You are the 99th visitor. Press OK to panic.",
    isRealError: false,
  },
];
