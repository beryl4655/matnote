// 화면을 옮길 때마다 새로 만들어지는 감싸개: 새 화면이 서서히 나타나 "툭" 바뀌는 느낌을 없앤다.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
