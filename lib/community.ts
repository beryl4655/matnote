// 메뉴 > 커뮤니티: 바깥 사이트로 가는 링크만 둔다 (내용을 가져오거나 저장하지 않는다).
// 넣는 기준: 실제로 열리고, 2026년에도 글이 올라오고, 광고 과다가 아닐 것 (2026-11-18 확인).
// 도장 블로그는 "다른 도장 수련생 환영" 공지를 확인한 곳만, 글이 아니라 블로그 첫 화면으로 건다 (링크가 오래 가게).
export interface CommunityLink {
  name: string;
  url: string;
  description: string;
  note?: string;
}

export interface CommunityGroup {
  title: string;
  description?: string;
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
    title: "오픈매트 일정",
    description: "다른 도장 오픈매트에 갈 때는 다니는 도장 관장님께 먼저 말씀드리는 게 예의예요.",
    links: [
      {
        name: "bjj.space 한국 오픈매트",
        url: "https://bjj.space/open-mats/browse?country=South+Korea",
        description: "전국 도장의 오픈매트를 요일·시간별로 모아 보여 줘요.",
        note: "도장 시간표를 모은 정보라, 외부인 참가 가능 여부는 도장에 꼭 확인하세요. 영어 사이트예요.",
      },
      {
        name: "흑장미클럽 여성 오픈매트",
        url: "https://blackrose-20fbb.web.app",
        description: "매월 마지막 일요일에 열리는 여성 오픈매트예요. 소속 상관없이 신청할 수 있어요.",
        note: "여성만 참가할 수 있어요. 신청은 구글 로그인이 필요해요.",
      },
      {
        name: "롤링스쿨 오픈맷",
        url: "https://www.rollingsc.com/%EB%A1%A4%EC%8A%A4-%EC%98%A4%ED%94%88%EB%A7%B7-%EC%8B%A0%EC%B2%AD",
        description: "기부 세미나와 오픈맷을 묶은 행사예요. 회마다 장소가 바뀌어요.",
        note: "유료 신청제이고, 지금은 열리는 날이 정해져 있지 않아요.",
      },
    ],
  },
  {
    title: "공휴일 오픈매트를 여는 도장",
    description: "다른 도장 수련생도 오라고 공지한 곳이에요. 공휴일에만 열려서 블로그에서 날짜를 확인하세요.",
    links: [
      {
        name: "와이어 주짓수 경기광주",
        url: "https://blog.naver.com/yeojitsu",
        description: "경기 광주 · 공휴일·명절 오픈매트를 블로그에 공지해요.",
        note: "다른 네트워크는 참가비가 있고, 소속 관장님 허락이 필요할 때가 있어요.",
      },
      {
        name: "팀루츠 동백 주짓수",
        url: "https://blog.naver.com/itshaveagoodtime",
        description: "용인 동백 · 공휴일마다 오픈매트를 열어요.",
      },
      {
        name: "EP주짓수",
        url: "https://blog.naver.com/epbjjkor",
        description: "서울 은평(연신내) · 다른 체육관도 환영하는 공휴일 오픈매트를 가끔 열어요.",
        note: "날짜는 주로 인스타그램에 올라와요.",
      },
    ],
  },
  {
    title: "도장 찾기",
    links: [
      {
        name: "bjj.space 한국 도장 목록",
        url: "https://bjj.space/gyms/south-korea",
        description: "전국 주짓수 도장을 도시별로 찾을 수 있어요.",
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
