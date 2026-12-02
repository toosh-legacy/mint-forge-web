"use client";

import { createContext, useContext, type ReactNode } from "react";
import { Note, P, Photo, Quote, Row, Seal, Spacer, Title } from "./parts";

/* The lore book's pages, in order. Drawn from the player-facing story only (Parts I–IV of the
   Chronicles of Forgevale): nothing from the writer-only greater story is on the site. */

export const BookNav = createContext<(page: number) => void>(() => {});

export type LorePage = { kicker: string; body: ReactNode };

function ContentsLink({ to, children }: { to: number; children: ReactNode }) {
  const goTo = useContext(BookNav);
  return (
    <li>
      <button type="button" onClick={() => goTo(to)} className="lb-toc-item">
        <span>{children}</span>
        <span aria-hidden className="lb-toc-dots" />
        <span>{to + 1}</span>
      </button>
    </li>
  );
}

/** Chapters: [page index, contents label, short tab label]. Drives the contents page and the chapter tabs. */
export const TOC: [number, string, string][] = [
  [2, "Before the Kingdoms", "Origins"],
  [3, "The Three Titans", "Titans"],
  [5, "The Realm of Forgevale", "The Realm"],
  [6, "Prologue · The Day of Binding", "Prologue"],
  [8, "I · The First Forging", "Ch. I"],
  [9, "II · Cardwick & the Lanternfall Cup", "Ch. II"],
  [10, "III · The Forgotten Sovereign", "Ch. III"],
  [12, "A Field Guide to the Veil", "The Veil"],
  [13, "IV · Where the Truth Lives", "Ch. IV"],
  [15, "Eledrith, City of Eternals", "Eledrith"],
  [16, "The Guild of the Eternal Bough", "The Guild"],
  [17, "The Siege of Eledrith", "The Siege"],
];

export const PAGES: LorePage[] = [
  {
    kicker: "Frontispiece",
    body: (
      <div className="lb-frontis">
        <p className="lb-kicker">MintForge · Eternal</p>
        <h3 className="lb-frontis-title">
          The Chronicles
          <br />
          of Forgevale
        </h3>
        <svg aria-hidden viewBox="0 0 120 8" className="lb-flourish">
          <path d="M2 4h46M72 4h46" stroke="currentColor" strokeWidth="1" />
          <path d="M60 0l4 4-4 4-4-4z" fill="var(--mint)" />
        </svg>
        <P className="lb-center lb-italic">
          Being a Forger’s scrapbook of the realm: its Titans, its first cards, and the long road to the City of Eternals.
        </P>
        <Seal className="lb-frontis-seal" />
        <Note tilt={-4} className="lb-center">
          If found, return to the Forge.
          <br />
          It has not forgotten you.
        </Note>
      </div>
    ),
  },
  {
    kicker: "Contents",
    body: (
      <>
        <Title>Contents</Title>
        <ol className="lb-toc">
          {TOC.map(([to, label]) => (
            <ContentsLink key={to} to={to}>
              {label}
            </ContentsLink>
          ))}
        </ol>
        <Spacer />
        <Note tilt={-3}>Tap a chapter to turn straight to it ↑</Note>
      </>
    ),
  },
  {
    kicker: "The Song of the First Card",
    body: (
      <>
        <Title kicker="As the Elder Forgekeeper tells it">Before the Kingdoms</Title>
        <P drop>
          Before the kingdoms, before the battles, before the stars had names, there was only the Silence.
        </P>
        <Quote>
          Then came Polyphius the Forgefather. He raised his hammer over the dark. He struck… and from the fire, the first card took its form.
        </Quote>
        <P>
          Quasar Regent, sovereign of the cosmos, poured the light of the stars into it: magic, ritual, and the power to evolve. Then Goldrax
          the Dread rose from the fire beneath the world and breathed his fury into its heart: the rage to fight, and the will to win.
        </P>
        <P>And so the first card was born.</P>
        <Spacer />
        <Note tilt={2}>Every card forged since carries a little of all three.</Note>
      </>
    ),
  },
  {
    kicker: "Part I · The Founding Titans",
    body: (
      <>
        <Title kicker="Form · Life · Fury">The Three Titans</Title>
        <Photo src="/lore/polyphius.webp" alt="Polyphius, a titan of stone and iron, in the sky over snowy peaks" caption="Polyphius, over the northern peaks" tilt={-1.5} />
        <P>
          The Titans are no distant myth. They stand in the sky over Forgevale, vast and visible, and the faithful of the Order of the Three
          keep a sanctuary to them on a mountain summit.
        </P>
        <P>
          <b>Polyphius Mechtitan</b>, the Forgefather, gave the cards their bodies. Craft, metal and fire are his, and every smith in the realm
          strikes in his name.
        </P>
      </>
    ),
  },
  {
    kicker: "Part I · The Founding Titans",
    body: (
      <>
        <Row>
          <Photo src="/lore/quasar.webp" alt="Quasar Regent, gold-armoured, raising his hands above a ring of runes" ratio="4 / 3" width="46%" tilt={2} tape={["gold", "none"]} caption="Quasar Regent" />
          <Photo src="/lore/goldrax.webp" alt="Goldrax the Dread, a dragon of black scales and molten fire" ratio="4 / 3" width="46%" tilt={-2.5} tape={["none", "rust"]} caption="Goldrax the Dread" />
        </Row>
        <P>
          <b>Quasar Regent</b>, sovereign of the cosmos, gave the cards life, magic and the power to evolve. The gentlest of the three, he
          sees change as life rather than corruption.
        </P>
        <P>
          <b>Goldrax the Dread</b>, the Dragon God, gave them fury. Every duel’s fire and every refusal to yield is his. Dragons are his
          creatures, and he keeps a shrine and priesthood of his own.
        </P>
        <Spacer />
        <Note tilt={-2}>Three powers… bound as one.</Note>
      </>
    ),
  },
  {
    kicker: "Part I · The Realm",
    body: (
      <>
        <Title kicker="An open world older than its kingdoms">The Realm of Forgevale</Title>
        <Photo src="/lore/village.webp" alt="The red roofs of Forgevale village from above" caption="home: red roofs, the forge, the plaza" tilt={1.2} tape={["gold", "mint"]} />
        <P>
          Villages, castles, forests, mountains and seas, explored freely: on foot, on horseback, even by pegasus. Duel with cards, study nine
          disciplines of magic, fight with blade and bow, and learn the old crafts, from smithing to card forging.
        </P>
        <Quote by="the narrator">You’ve been asleep a long… long time. But the Forge has not forgotten you.</Quote>
      </>
    ),
  },
  {
    kicker: "Prologue",
    body: (
      <>
        <Title kicker="Prologue">The Day of Binding</Title>
        <Photo src="/lore/soren.webp" alt="Elder Soren, bearded and robed, leaning on a gnarled staff in the festival square" ratio="21 / 9" caption="Elder Soren, at the Binding Stone" tilt={-1} />
        <P drop>
          It is festival morning, the day Forgevale’s young duelists are bound to their first card. Pennants, honey cakes, dancers at the
          Binding Pole. In the square, Elder Soren waits.
        </P>
        <Quote by="Elder Soren">Every duelist begins with their first card, but it is not simply handed to you. You must fight to prove you deserve it.</Quote>
        <P>He lends you a Puglin, and sends you to face a Mossgroll stirring at the forest edge.</P>
      </>
    ),
  },
  {
    kicker: "Prologue",
    body: (
      <>
        <Photo src="/lore/stone.webp" alt="A carved stone in the grass, glowing with three golden sigils" caption="three gods… and a fourth, gouged away" tilt={1.8} tape={["mint", "mint"]} />
        <P>
          Beaten, the Mossgroll limps off and reveals what it was guarding: a carved stone beneath a twisted tree, showing the three Titans and a
          fourth, greater figure that someone has carefully gouged away.
        </P>
        <P>Touching it brings a vision over the northern peaks, and a voice from beyond them:</P>
        <Quote>Three titans watch over all. It’s their will that defines your destiny, newly bound.</Quote>
        <Spacer />
        <Note tilt={-3}>Who was the fourth figure? Who scratched him out? And whose voice was that?</Note>
      </>
    ),
  },
  {
    kicker: "Chapter One",
    body: (
      <>
        <Title kicker="Chapter One">The First Forging</Title>
        <Photo src="/lore/forging.webp" alt="A card born in rings of gold and rose light above the anvil while Elder Soren watches" caption="born in light above the anvil" tilt={-1.4} />
        <P>
          Puglin raiders overturn a carriage at the forest fork; its owner, the wealthy Mr. Verich of the Gilded Ledger, leaves you his calling
          card. The old smiths say a beast’s ears hold more of its spirit than its heart, so three Puglin ears it is.
        </P>
        <P>
          Then the ritual, wordless by design: one strike of the hammer, the card born in light, and the Forgemoire, an iron-bound tome, takes
          it into its pages.
        </P>
      </>
    ),
  },
  {
    kicker: "Chapter Two",
    body: (
      <>
        <Title kicker="Chapter Two">Cardwick &amp; the Lanternfall Cup</Title>
        <Row>
          <Photo src="/lore/coliseum.webp" alt="The west gate of the Grand Coliseum of Cardwick, with stained-glass dragons and purple banners" ratio="4 / 3" width="47%" tilt={-2} tape={["gold", "none"]} caption="the Grand Coliseum" />
          <Photo src="/lore/blessing.webp" alt="The coliseum under a violet, star-filled astral sky" ratio="4 / 3" width="47%" tilt={2} tape={["none", "mint"]} caption="Quasar’s blessing" />
        </Row>
        <P drop>
          Up the north road lies Cardwick, a duelists’ town built around a 6,851-seat coliseum. The Lanternfall Cup final is on: Liora Starling
          against the champion Dravon Ironquill.
        </P>
        <P>Then, before a card is played, a thread of violet light falls from the western sky, and the final is played under the stars.</P>
        <Spacer />
        <Note tilt={-2}>The gods aren’t only myth. They watch, and sometimes they reach down.</Note>
      </>
    ),
  },
  {
    kicker: "Chapter Three",
    body: (
      <>
        <Title kicker="Chapter Three">The Forgotten Sovereign</Title>
        <Photo src="/lore/dream.webp" alt="A six-winged silhouette beneath a blazing sigil in a pale astral void" caption="the dream" tilt={-1} tape={["mint", "mint"]} />
        <P drop>
          It has been a long few days. You go home to rest, and the bed opens into a dream: a pale astral void, its edges bending as if
          seen through water.
        </P>
        <P>Ahead, the carved stone’s fourth figure stands whole at last, above a still, six-winged silhouette. One name reaches you:</P>
        <Quote>Aelthezar…</Quote>
        <P>He dissolves. You wake, breathing hard.</P>
      </>
    ),
  },
  {
    kicker: "Chapter Three, continued",
    body: (
      <>
        <Row>
          <Photo src="/lore/veilwood.webp" alt="A Veilwood tree with silver-grey bark and pale leaves" ratio="4 / 5" width="40%" tilt={-3} tape={["gold", "none"]} caption="Veilwood" />
          <Photo src="/lore/mask.webp" alt="The Veilwood Mask: a solemn, bearded carved face with a branch growing from its brow" ratio="4 / 5" width="44%" tilt={2.5} tape={["none", "mint"]} caption="the Mask" />
        </Row>
        <P>
          Soren needs three pieces of Veilwood, silver-grey timber from a hidden grove that carries the Veil in its grain. Few in Forgevale can
          even cut it. You can.
        </P>
        <P>From it he carves a mask: not a disguise, but an instrument of seeing.</P>
        <div className="lb-script">
          <p><b>SOREN</b> What did you see?</p>
          <p><b>YOU</b> I think it was a king… a king of gods.</p>
          <p><b>SOREN</b> Aelthezar… He is coming…</p>
        </div>
      </>
    ),
  },
  {
    kicker: "A Field Guide",
    body: (
      <>
        <Title kicker="Wind that listens · Wood that remembers">The Veil</Title>
        <P>
          The Veil is Forgevale’s second face: memories that cling to places, echoes, glimpses of the future, beings made of something other
          than flesh. Ordinary reality sits on top of it like a still lake on deep water.
        </P>
        <Photo src="/lore/veilwolf.webp" alt="A pale, translucent veiled wolf in a moonlit meadow" caption="a veiled wolf, only half there" tilt={1.4} />
        <P>
          A Veil creature stronger than your mask can perceive is invisible: only its shadow betrays it, and arrows pass straight through. It can
          still hurt you. Grow your <b>Veilguard</b> through real deeds and the mask is re-forged, tier by tier, to see further.
        </P>
      </>
    ),
  },
  {
    kicker: "Chapter Four",
    body: (
      <>
        <Title kicker="Chapter Four">Where the Truth Lives</Title>
        <Photo src="/lore/vision.webp" alt="A distant city of golden trees and terraces seen through shafts of light" caption="seen through the Veil" tilt={-1.2} tape={["gold", "gold"]} />
        <P drop>
          Nobody sends you. Out of your own curiosity you lift the mask again, and a second vision opens: enormous mountains, golden leaves,
          elegant bridges, celestial light. No name. Only the same voice:
        </P>
        <Quote>Go where the truth lives.</Quote>
        <P>The map shows only a faint circle over the north-eastern mountains. The journey is long, and it is yours.</P>
      </>
    ),
  },
  {
    kicker: "Chapter Four, continued",
    body: (
      <>
        <Title kicker="Not a god. Not a ghost.">Vindr, the Living Wind</Title>
        <Photo src="/lore/vindr.webp" alt="Ribbons of living air gathering beside a hooded traveller on a mountain overlook" ratio="21 / 9" caption="on the Wind’s Rest" tilt={1.2} tape={["mint", "none"]} />
        <P>
          At an overlook below the mountains, the grass bends, leaves lift, and out of the moving air gathers Vindr: wind itself, paying
          attention. Ancient, serene, and kind by choice.
        </P>
        <Quote by="Vindr">The Veil has many secrets. You will not find the answers you seek in a small village.</Quote>
        <Quote by="Vindr">Find a way to the High Council and seek their guidance on your vision.</Quote>
      </>
    ),
  },
  {
    kicker: "Part III",
    body: (
      <>
        <Title kicker="Part III">Eledrith, City of Eternals</Title>
        <Photo src="/lore/eledrith.webp" alt="An elven city strung up a mountain valley among golden trees, the sea beyond" caption="everything that matters is uphill" tilt={-1} />
        <P>
          An ancient High Elven city climbing a mountain valley, built around life-trees older than its oldest stone.
        </P>
        <ul className="lb-list">
          <li><b>The Rootward</b>: the gate, the Wardens and the Emberhall Forges.</li>
          <li><b>The Gildmarch</b>: the Lanternmarket, whose lamps are never all dark.</li>
          <li><b>The Aureate Court</b>: the palace, and the High Council’s terrace.</li>
        </ul>
      </>
    ),
  },
  {
    kicker: "Part IV",
    body: (
      <>
        <Title kicker="Part IV">The Guild of the Eternal Bough</Title>
        <Photo src="/lore/guild.webp" alt="The white hall and round tower of the guild on a cliff platform above the city" caption="the east cliff platform" tilt={1.4} tape={["gold", "mint"]} />
        <Quote>We are archers, fletchers, woodworkers and keepers of the Veilwood craft. Any who would learn may take our oath.</Quote>
        <P>
          Here your Veil knowledge becomes craft: your first elven bow made with your own hands, Veilwood purified in blue flame, and the mask
          re-forged at the Mask Altar.
        </P>
        <Note tilt={-1.5}>Initiate → Bowhand → Fletcher → Warden → Master → Elder of the Bough</Note>
      </>
    ),
  },
  {
    kicker: "Part IV",
    body: (
      <>
        <Title kicker="A roar rolls down from the mountains…">The Siege of Eledrith</Title>
        <Photo src="/lore/siege.webp" alt="A red dragon perched among burning fires on a city terrace" ratio="21 / 9" caption="the Dragon of the Great Massif" tilt={-1.4} tape={["rust", "rust"]} />
        <P>
          Warning bells through every district. A dragon crests the ridge, and in a thousand years no enemy has passed the Rootward Gate. You
          answer with the bow the elves taught you to make.
        </P>
        <Note tilt={-2}>But dragons are Goldrax’s own creatures. Why would one come here?</Note>
        <Spacer />
        <div className="lb-end">
          <Seal />
          <p>
            The rest of these pages are still blank.
            <br />
            <span className="lb-hand">The Veil has many secrets…</span>
          </p>
        </div>
      </>
    ),
  },
];
