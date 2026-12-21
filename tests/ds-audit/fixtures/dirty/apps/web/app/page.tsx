export function Page() {
  return (
    <div>
      <p style={{ width: 120, opacity: 1 }}>a</p>
      <p style={{ margin: '8px' }}>b</p>
      <span style="padding: 4px">c</span>
      <i style={{ ['--local' as string]: 1, '--other': 'x' }} />
    </div>
  );
}
