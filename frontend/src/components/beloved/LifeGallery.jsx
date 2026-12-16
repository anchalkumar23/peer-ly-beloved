import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";

const moments = [
  { image: "team-outside", title: "Everyone in the frame", alt: "Scribbld teammates crowd together for a selfie outside", focus: "center 54%" },
  { image: "millennial-achievers", title: "Millennial Achievers 2025", alt: "Three teammates pose with a Millennial Achievers trophy", focus: "center 44%" },
  { image: "sheet-mask-break", title: "Sheet mask break", alt: "Teammates wearing skincare sheet masks pose together in the office", focus: "center 60%" },
  { image: "office-blues", title: "The blue-and-white crew", alt: "Five teammates in blue and white pose by the office bookshelf", focus: "center 41%" },
  { image: "expo-day", title: "A day at the expo", alt: "Three teammates pose outside a busy trade show", focus: "center 58%" },
  { image: "shop-selfie", title: "Tiny figures, big smiles", alt: "Five teammates take a selfie while holding up miniature figures", focus: "center 43%" },
  { image: "under-the-lanterns", title: "Under the lanterns", alt: "The team poses under colorful lanterns and string lights", focus: "center 77%" },
  { image: "awards-selfie", title: "An awards night selfie", alt: "Three teammates smile for a close-up selfie at the awards", focus: "94% center" },
  { image: "party-portrait", title: "All dressed up", alt: "Six teammates pose in front of a gold fringe backdrop", focus: "center 47%" },
];

export const lifeImage = (name) => `${process.env.PUBLIC_URL}/life/${name}.webp`;

export default function LifeGallery() {
  const track = useRef(null);
  const cursor = useRef(null);
  const dialog = useRef(null);
  const trigger = useRef(null);
  const [selected, setSelected] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });
  const moment = moments[selected];

  useEffect(() => {
    const rail = track.current;
    const label = cursor.current;
    const preference = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let animation = 0;
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;

    function follow() {
      animation = 0;
      x += (targetX - x) * 0.26;
      y += (targetY - y) * 0.26;
      label.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (Math.abs(targetX - x) + Math.abs(targetY - y) > 0.4) {
        animation = requestAnimationFrame(follow);
      }
    }

    function hide() {
      delete label.dataset.visible;
      cancelAnimationFrame(animation);
      animation = 0;
    }

    function move(event) {
      if (
        !preference.matches || event.pointerType !== "mouse" ||
        !(event.target instanceof Element) || !event.target.closest("[data-life-photo]") || dialog.current?.open
      ) {
        hide();
        return;
      }
      targetX = Math.min(event.clientX + 13, window.innerWidth - 73);
      targetY = Math.min(event.clientY + 15, window.innerHeight - 73);
      if (!label.dataset.visible) {
        x = targetX;
        y = targetY;
        label.dataset.visible = "true";
      }
      if (!animation) animation = requestAnimationFrame(follow);
    }

    function updateEdges() {
      const start = rail.scrollLeft <= 2;
      const end = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
      setEdges((previous) => previous.start === start && previous.end === end ? previous : { start, end });
    }

    const resize = new ResizeObserver(updateEdges);
    resize.observe(rail);
    updateEdges();
    rail.addEventListener("pointermove", move);
    rail.addEventListener("pointerleave", hide);
    rail.addEventListener("scroll", updateEdges, { passive: true });
    window.addEventListener("scroll", hide, { passive: true });
    window.addEventListener("blur", hide);
    preference.addEventListener("change", hide);
    return () => {
      hide();
      resize.disconnect();
      rail.removeEventListener("pointermove", move);
      rail.removeEventListener("pointerleave", hide);
      rail.removeEventListener("scroll", updateEdges);
      window.removeEventListener("scroll", hide);
      window.removeEventListener("blur", hide);
      preference.removeEventListener("change", hide);
    };
  }, []);

  function scrollPhotos(direction) {
    const rail = track.current;
    const print = rail.querySelector("[data-life-photo]");
    const gap = parseFloat(getComputedStyle(rail).columnGap);
    const step = print.offsetWidth + gap;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.scrollBy({ left: direction * step, behavior: reduced ? "instant" : "smooth" });
  }

  function openPhoto(index, event) {
    trigger.current = event.currentTarget;
    delete cursor.current.dataset.visible;
    setSelected(index);
    dialog.current.showModal();
  }

  function changePhoto(direction) {
    setSelected((index) => (index + direction + moments.length) % moments.length);
  }

  function handleKeys(event) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      changePhoto(event.key === "ArrowLeft" ? -1 : 1);
    }
  }

  return (
    <section className="life-section" id="life" aria-labelledby="life-title">
      <div className="beloved-bound life-heading">
        <div>
          <h2 id="life-title">Just another <em>Tuesday.</em></h2>
          <p>Awards nights, office antics, and the bits in between.</p>
        </div>
        <div className="life-controls" aria-label="Scroll photos">
          <button type="button" onClick={() => scrollPhotos(-1)} aria-label="Scroll to previous photos" disabled={edges.start}>
            <ArrowLeft aria-hidden="true" />
          </button>
          <button type="button" onClick={() => scrollPhotos(1)} aria-label="Scroll to next photos" disabled={edges.end}>
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
      </div>

      <ul className="life-track" ref={track}>
        {moments.map(({ image, title, focus }, index) => (
          <li key={image}>
            <button type="button" className="life-print" data-life-photo onClick={(event) => openPhoto(index, event)}
              aria-label={`View photo: ${title}`} aria-haspopup="dialog">
              <span className="life-print-art">
                <img src={lifeImage(image)} alt="" style={{ objectPosition: focus }} loading="lazy" draggable="false" />
              </span>
              <span className="life-print-caption">{title}<ArrowUpRight size={15} aria-hidden="true" /></span>
            </button>
          </li>
        ))}
      </ul>
      <div className="life-cursor" aria-hidden="true" ref={cursor}><span>View <ArrowUpRight size={13} /></span></div>

      <dialog className="life-dialog" ref={dialog} aria-labelledby="life-dialog-title" onKeyDown={handleKeys}
        onClose={() => trigger.current?.focus()} onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current.close();
        }}>
        <div className="life-dialog-content">
          <button type="button" className="life-close" onClick={() => dialog.current.close()} aria-label="Close photo">
            <X aria-hidden="true" />
          </button>
          <img key={moment.image} src={lifeImage(moment.image)} alt={moment.alt} loading="lazy" />
          <div className="life-dialog-bar">
            <div aria-live="polite">
              <h3 id="life-dialog-title">{moment.title}</h3>
              <p>{selected + 1} of {moments.length}</p>
            </div>
            <div className="life-controls">
              <button type="button" onClick={() => changePhoto(-1)} aria-label="Previous photo"><ArrowLeft aria-hidden="true" /></button>
              <button type="button" onClick={() => changePhoto(1)} aria-label="Next photo"><ArrowRight aria-hidden="true" /></button>
            </div>
          </div>
        </div>
      </dialog>
    </section>
  );
}
