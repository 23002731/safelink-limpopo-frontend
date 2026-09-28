// One awareness card: a picture, a short title and a caption.
// `img` is optional. If you leave it out, the card shows no picture.
// To use your own photo, import it and pass it in (see src/assets/photos/README.md).
function AwarenessCard({ img, title, caption }) {
  return (
    <div className="card">
      {img && <img src={img} alt="" />}
      <div className="card-text">
        <h3>{title}</h3>
        <p>{caption}</p>
      </div>
    </div>
  );
}

export default AwarenessCard;
