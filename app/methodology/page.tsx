import type { Metadata } from "next";
import { LABEL_TEXT } from "@/lib/positions.ts";

export const metadata: Metadata = { title: "How positions are labelled" };

export default function Methodology() {
  return (
    <article className="prose">
      <h1>How positions are labelled</h1>
      <p>
        Every member gets one label, and every label rests on evidence listed on their page with a link to the source. A label is
        either <strong>stated</strong> (the member did or said it on the record about this bill) or <strong>inferred</strong> (our
        reading of indirect evidence).
      </p>

      <h2>The labels</h2>
      <ul>
        <li><strong>{LABEL_TEXT.supports}</strong> / <strong>{LABEL_TEXT.opposes}</strong>: stated. A passage vote, sponsorship, cosponsorship, or the member&rsquo;s own words about the bill.</li>
        <li><strong>{LABEL_TEXT.undecided}</strong>: stated. The member spoke about the bill without taking a side.</li>
        <li><strong>{LABEL_TEXT["leans-support"]}</strong> / <strong>{LABEL_TEXT["leans-oppose"]}</strong>: inferred. No stated position, but indirect evidence points one way.</li>
        <li><strong>{LABEL_TEXT["mixed-signals"]}</strong>: inferred. Indirect evidence points both ways.</li>
        <li><strong>{LABEL_TEXT["no-position"]}</strong>: nothing found yet. This is not the same as neutral.</li>
      </ul>

      <h2>What counts, in order</h2>
      <ol>
        <li>
          <strong>Passage votes</strong> on the bill, a Senate companion, or a reintroduced successor: final passage, suspension
          and pass, conference reports, concurring in the other chamber&rsquo;s version. Yea is support, Nay is opposition. The most
          recent passage vote decides.
        </li>
        <li>
          <strong>Other stated evidence</strong>: sponsoring, cosponsoring (from Congress.gov), and the member&rsquo;s own statements
          about the bill (press releases, floor speeches, posts, interviews). The most recent one decides, so a member who cosponsored
          and later spoke against the bill is shown by the later statement. When stated evidence points both ways the label is marked
          &ldquo;conflicting&rdquo;. A withdrawn cosponsorship is shown but carries no direction.
        </li>
        <li>
          <strong>Inferred evidence</strong>, used only when there is nothing stated: cloture and motion-to-proceed votes on the bill,
          statements on the subject rather than the bill, and the member&rsquo;s record on related bills that are marked as pointing
          the same way (or the opposite way) as this one.
        </li>
      </ol>
      <p>
        Amendment votes, motions to recommit or table, and Present or Not Voting are listed but never used as a signal. Committee seats
        are shown as context and never set a position. Party is never used to infer a position.
      </p>

      <h2>Sources</h2>
      <ul>
        <li>Members and committee seats: the public-domain <a href="https://github.com/unitedstates/congress-legislators">congress-legislators</a> dataset.</li>
        <li>Bill status, actions, sponsors and cosponsors: the <a href="https://api.congress.gov">Congress.gov API</a>.</li>
        <li>Roll calls: the House Clerk and Senate roll-call records linked from the bill&rsquo;s actions.</li>
        <li>
          Statements: entered by hand in <code>data/statements.json</code>. Each one must link to the original source, and an inferred
          statement must give its reasoning. Each shows the date someone last checked the quote against the source.
        </li>
      </ul>
    </article>
  );
}
