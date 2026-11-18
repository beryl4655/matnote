// 메뉴 > 주짓수 커뮤니티: 바깥 사이트로 가는 링크만 둔다 (내용을 가져오거나 저장하지 않는다).
// 넣는 기준: 실제로 열리고, 2026년에도 글이 올라오고, 특정 도장 카페·유료·광고 과다가 아닐 것 (2026-11-18 확인).
export interface CommunityLink {
  name: string;
  url: string;
  description: string;
  note?: string;
}

export interface CommunityGroup {
  title: string;
  links: CommunityLink[];
}

export const COMMUNITY_CHECKED_AT = "2026년 11월";

export const COMMUNITY_GROUPS: CommunityGroup[] = [
  {
    title: "국내 커뮤니티",
    links: [
      {
        name: "디시인사이드 주짓수 마이너 갤러리",
        url: "https://gall.dcinside.com/mgallery/board/lists?id=bjj",
        description: "국내 수련자들이 기술·도복·승급·스파링 이야기를 나누는 게시판이에요.",
        note: "익명 게시판이라 말투가 거칠 수 있어요.",
      },
    ],
  },
  {
    title: "도장·오픈매트 찾기",
    links: [
      {
        name: "bjj.space 한국 도장 목록",
        url: "https://bjj.space/gyms/south-korea",
        description: "전국 주짓수 도장을 도시별로 찾고, 일부 도장의 오픈매트 정보를 볼 수 있어요.",
        note: "이용자가 함께 채우는 정보라 방문 전에 도장에 확인하세요. 영어 사이트예요.",
      },
    ],
  },
  {
    title: "해외 커뮤니티·공식 정보",
    links: [
      {
        name: "Reddit r/bjj",
        url: "https://www.reddit.com/r/bjj/",
        description: "세계 최대 주짓수 커뮤니티예요. 입문 조언과 기술 질문이 많아요.",
        note: "영어 사이트예요.",
      },
      {
        name: "IBJJF (국제브라질리언주짓수연맹)",
        url: "https://ibjjf.com/",
        description: "경기 규칙과 국제 대회 일정·결과를 볼 수 있는 공식 사이트예요.",
        note: "영어 사이트예요.",
      },
    ],
  },
];
