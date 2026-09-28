// The frame every page uses: a title, a one-line explanation, then the page content.
// wide = true for pages with a grid or a big map.
function Page({ title, lead, wide, children }) {
  return (
    <div className={wide ? 'page page-wide' : 'page'}>
      <h1>{title}</h1>
      {lead && <p className="lead">{lead}</p>}
      {children}
    </div>
  );
}

export default Page;
