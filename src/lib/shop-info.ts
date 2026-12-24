/**
 * 가게 이름과 정보. 화면, 검색·공유 정보, 앱 이름, 견본 상점이 모두 이 이름을 읽는다.
 * 이름을 바꾸면 `src/server/config.ts` 의 SHOP_NAME 기본값도 같게 맞춘다(테스트가 확인한다).
 * 판매를 시작하기 전에 나머지도 실제 정보로 바꾼다.
 */
export const shopInfo = {
  company: "채끝축산",
  owner: "홍길동",
  businessNumber: "000-00-00000",
  mailOrderNumber: "0000-지역-0000",
  /** 축산물판매업 영업신고증에 적힌 번호. */
  livestockSalesNumber: "제0000-0000000호",
  address: "가게 주소",
  phone: "00-0000-0000",
  email: "hello@example.com",
  hours: "평일 오전 10시부터 오후 5시까지",
} as const;
