"use client";
import { sections, copy } from "@/config/content";
import { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Copy,
  ArrowUpRight,
} from "lucide-react";
import { club, whatsapp } from "@/config/club";
import { choices, times, minAge, maxAge } from "@/config/programs";
import { CTA, Heading } from "./ui";
export function Contact({ full = false }: { full?: boolean }) {
  const [name, setName] = useState("");
  const [year, setYear] = useState("");
  const [choice, setChoice] = useState(choices[0]);
  const [time, setTime] = useState(times[0]);
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("");
  const summary = [
    club.greeting,
    "Adım: " + name.trim(),
    "Sporcunun doğum yılı: " + year,
    "Yay tercihi: " + choice,
    full ? "Uygun zaman: " + time : "",
    note.trim(),
  ]
    .filter(Boolean)
    .join("\n");
  const now = new Date().getFullYear();
  return (
    <section className="soft" id="deneme">
      <div className="wrap block-pad split">
        <div>
          <Heading {...sections.contact} />
          <a className="detail" href={"tel:" + club.phone.replaceAll(" ", "")}>
            <Phone />
            {club.phone}
          </a>
          <a className="detail" href={"mailto:" + club.mail}>
            <Mail />
            {club.mail}
          </a>
          <h3>{copy.hours}</h3>
          {club.hours.map(([day, time]) => (
            <div key={day} className="row">
              {day}
              <b>{time}</b>
            </div>
          ))}
          <div className="map">
            <MapPin />
            <strong>{club.address}</strong>
            <p>{club.directions}</p>
            {club.map ? (
              <a href={club.map}>Haritada aç ↗</a>
            ) : (
              <small>Örnek konum · Şematik harita</small>
            )}
          </div>
          <div className="flex gap-6">
            {club.socials.map(([name, url]) => (
              <a key={name} className="detail" href={url}>
                {name}
                <ArrowUpRight size={16} />
              </a>
            ))}
          </div>
        </div>
        <form
          id={full ? "ders-formu" : undefined}
          className="panel"
          onChange={() => setStatus("")}
          onSubmit={async (e) => {
            e.preventDefault();
            if (
              (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
                "value",
              ) === "copy"
            ) {
              try {
                await navigator.clipboard.writeText(summary);
                setStatus("Özet kopyalandı.");
              } catch {
                setStatus("Aşağıdaki metni seçip kopyalayabilirsin.");
              }
              return;
            }
            window.location.assign(whatsapp(summary));
          }}
        >
          <h3>{club.trial}</h3>
          <p>{copy.contactNote}</p>
          <label>
            Ad soyad (18 yaş altı için veli)
            <input
              required
              autoComplete="name"
              maxLength={70}
              pattern=".*\S.*\s+.*\S.*"
              title="Adınızı ve soyadınızı yazın"
              placeholder="Adınız ve soyadınız"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <div className="fields">
            <label>
              Sporcunun doğum yılı
              <input
                type="number"
                required
                min={now - maxAge}
                max={now - minAge}
                placeholder="Örn. 2016"
                value={year}
                onChange={(e) => setYear(e.target.value)}
              />
            </label>
            <label>
              Yay tercihi
              <select
                value={choice}
                onChange={(e) => setChoice(e.target.value)}
              >
                {choices.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
          </div>
          {full && (
            <>
              <label>
                Tercih edilen zaman
                <select value={time} onChange={(e) => setTime(e.target.value)}>
                  {times.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label>
                Eklemek istediklerin (isteğe bağlı)
                <textarea
                  maxLength={300}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </label>
            </>
          )}
          <small>
            {copy.privacyNote} <Link href="/kvkk">KVKK metnini incele</Link>
          </small>
          <button className="btn primary" value="send">
            <MessageCircle size={19} />
            WhatsApp’ta Aç
          </button>
          {full && (
            <>
              <button className="btn link" value="copy">
                <Copy size={17} />
                Özeti Kopyala
              </button>
              <p role="status">{status}</p>
              {status && (
                <textarea
                  readOnly
                  aria-label="Mesaj özeti"
                  value={summary}
                  onFocus={(e) => e.target.select()}
                />
              )}
            </>
          )}
        </form>
      </div>
      {!full && (
        <div className="closing-wrap wrap">
          <section className="closing rings">
            <h2>{copy.closing}</h2>
            <div className="closing-actions">
              <CTA />
              <a href={whatsapp()}>
                <MessageCircle size={20} aria-hidden />
                WhatsApp
              </a>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
