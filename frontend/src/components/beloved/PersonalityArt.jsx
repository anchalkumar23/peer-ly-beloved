const illustrations = {
  soft_landing: [310, 199],
  side_quest: [348, 214],
  rabbit_hole: [263, 197],
  group_chat: [353, 208],
};

export function PersonalityArt({ id, reaction, className = "" }) {
  if (!Object.hasOwn(illustrations, id)) return null;

  const [width, height] = illustrations[id];
  return (
    <img
      key={reaction}
      className={reaction ? `${className} personality-reaction` : className}
      src={`${process.env.PUBLIC_URL}/personality/${id}.webp`}
      width={width}
      height={height}
      alt=""
      draggable="false"
    />
  );
}
