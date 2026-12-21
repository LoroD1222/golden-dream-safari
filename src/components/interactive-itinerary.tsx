"use client";

import Image from "next/image";
import {useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode} from "react";
import {FigmaIcon} from "@/components/figma-icon";
import {ItineraryAccommodation} from "@/components/itinerary-accommodation";
import {SafariRouteMap, type RouteMapSelection} from "@/components/safari-route-map";
import type {ItineraryDay, ItineraryRouteStop} from "@/features/itinerary/model";
import {routeStopIncludesDay} from "@/features/itinerary/route-data";
import {TripPlanIcon} from "@/components/trip-icons";
import type {StayOption} from "@/features/itinerary/trip-supplements";

const fallbackDayImages = ["/images/figma/98118ae1-bb7c-432c-b7b1-433d27c59b13.png", "/images/figma/8a34ea1e-253b-41f7-8c0c-cac8586c40b4.png", "/images/figma/27222719-4ba9-4724-a440-0fcb7923b931.png", "/images/figma/66d4cce3-2303-4bdf-a3b9-8d8f56ab67de.png"];

function normaliseCopy(value?: string) {
  return value?.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() || "";
}

function dayFacts(day: ItineraryDay) {
  return [
    ["Habitat", day.habitat],
    ["Journey", day.driveTime],
    ["Distance", day.distance],
    ["Pace", day.activityLevel],
    ["Meals", day.meals.length ? day.meals.join(" · ") : undefined],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));
}

export function InteractiveItinerary({
  tripTitle,
  days,
  routeStops: providedRouteStops,
  staysByDay,
  quoteHref,
  whatsappHref,
  tripType = "Wildlife safari",
  quoteCard,
  highlightedDay,
  dayPhotoFirst = false,
}: {
  tripTitle: string;
  days: ItineraryDay[];
  routeStops?: ItineraryRouteStop[];
  staysByDay?: Record<number, StayOption[]>;
  quoteHref: string;
  whatsappHref: string;
  tripType?: string;
  quoteCard?: {title: string; description: string; questionLink?: ReactNode};
  highlightedDay?: number;
  dayPhotoFirst?: boolean;
}) {
  const isMountainTrek = tripType === "Kilimanjaro trek" || tripType === "Mount Meru trek";
  const isDayTrip = tripType === "Day trip";
  const routeStops = useMemo(() => (providedRouteStops ?? []).filter(stop =>
    Number.isFinite(stop.coordinates?.lat) && Number.isFinite(stop.coordinates?.lng)), [providedRouteStops]);
  const dayNumbers = useMemo(() => days.map(day => day.dayNumber), [days]);
  const [selected, setSelected] = useState<RouteMapSelection>(() => ({
    dayNumber: days[0]?.dayNumber ?? 1,
    stopIndex: routeStops.findIndex(stop => routeStopIncludesDay(stop, days[0]?.dayNumber ?? 1)),
  }));
  const [mapExpanded, setMapExpanded] = useState(false);
  const mapDialog = useRef<HTMLDialogElement>(null);
  const dayTabs = useRef<HTMLDivElement>(null);
  const dayDetails = useRef<HTMLDivElement>(null);
  const mapDialogId = useId();
  const [openDays, setOpenDays] = useState(() => new Set(days.keys()));
  const activeStop = routeStops[selected.stopIndex];
  const activeDay = days.find(day => day.dayNumber === selected.dayNumber);
  const activeNarrative = activeDay?.narrative || activeDay?.activities[0]?.description;
  const showDaySummary = activeDay?.summary && !normaliseCopy(activeNarrative).startsWith(normaliseCopy(activeDay.summary));
  const mapSelection = activeStop ? selected : null;
  const allDaysOpen = days.length > 0 && openDays.size === days.length;

  useEffect(() => {
    const strip = dayTabs.current;
    const tab = strip?.querySelector<HTMLButtonElement>('button[aria-selected="true"]');
    if (!mapExpanded || !strip || !tab) return;
    if (dayDetails.current) dayDetails.current.scrollTop = 0;
    const stripBounds = strip.getBoundingClientRect();
    const tabBounds = tab.getBoundingClientRect();
    if (tabBounds.left < stripBounds.left) strip.scrollLeft += tabBounds.left - stripBounds.left - 16;
    if (tabBounds.right > stripBounds.right) strip.scrollLeft += tabBounds.right - stripBounds.right + 16;
  }, [mapExpanded, selected.dayNumber]);

  const stopList = <ol>{routeStops.map((stop, index) => <li key={`${stop.name}-${stop.label}-${index}`}>
    <button
      type="button"
      className={selected.stopIndex === index ? "is-active" : ""}
      aria-pressed={selected.stopIndex === index}
      onClick={() => setSelected({stopIndex: index, dayNumber: stop.dayNumber})}
    >
      <span>{String(index + 1).padStart(2, "0")}</span>
      <strong>{stop.name}</strong>
      <small>{stop.label}</small>
    </button>
  </li>)}</ol>;

  function selectDay(dayNumber: number) {
    const exact = routeStops.findIndex(stop => stop.dayNumber === dayNumber);
    const stopIndex = exact === -1 ? routeStops.findIndex(stop => routeStopIncludesDay(stop, dayNumber)) : exact;
    setSelected({dayNumber, stopIndex});
  }

  function moveDayTab(event: KeyboardEvent<HTMLDivElement>) {
    const index = days.findIndex(day => day.dayNumber === selected.dayNumber);
    const last = days.length - 1;
    let next: number;
    switch (event.key) {
      case "ArrowLeft": next = index <= 0 ? last : index - 1; break;
      case "ArrowRight": next = index >= last ? 0 : index + 1; break;
      case "Home": next = 0; break;
      case "End": next = last; break;
      default: return;
    }
    if (!days[next]) return;
    event.preventDefault();
    selectDay(days[next].dayNumber);
    event.currentTarget.querySelectorAll<HTMLButtonElement>("button")[next]?.focus();
  }

  function exploreDay(dayNumber: number) {
    const dayIndex = days.findIndex(day => day.dayNumber === dayNumber);
    if (dayIndex < 0) return;

    setOpenDays(current => current.has(dayIndex) ? current : new Set([...current, dayIndex]));
    mapDialog.current?.close();
    requestAnimationFrame(() => {
      const day = document.getElementById(`day-${dayNumber}`);
      day?.querySelector("summary")?.focus({preventScroll: true});
      day?.scrollIntoView({block: "start"});
    });
  }

  function toggleDay(index: number) {
    setOpenDays(current => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
    selectDay(days[index].dayNumber);
  }

  return <section className="trip-ref-itinerary section-shell" id="itinerary">
    <aside aria-label="Interactive trip route">
      <div className="trip-ref-itinerary-sticky">
        {routeStops.length > 0 ? <div className="trip-route-map-card">
          <div className="trip-route-map-canvas" id="itinerary-map">
            <SafariRouteMap stops={routeStops} dayNumbers={dayNumbers} selection={mapSelection} onSelect={setSelected} onExplore={exploreDay}/>
            <button
              className="trip-route-map-expand"
              type="button"
              aria-haspopup="dialog"
              aria-controls={mapDialogId}
              onClick={() => {
                mapDialog.current?.showModal();
                setMapExpanded(true);
              }}
            ><span className="trip-route-map-expand-arrow" aria-hidden="true"><FigmaIcon name="arrow-header" width={17}/></span>Open interactive map</button>
          </div>
          <div className="trip-route-map-stops">
            <p className="trip-route-map-kicker">Your route</p>
            {stopList}
            {activeStop && <div className="trip-route-map-detail" aria-live="polite">
              <strong>{activeStop.name}</strong>
              <p>{activeStop.description}</p>
              <a href="#itinerary-map">Back to map ↑</a>
            </div>}
          </div>
        </div> : <div className="trip-route-map-card trip-route-map-stops"><p className="trip-route-map-kicker">Your route</p><p>See the day-by-day itinerary for each stop.</p></div>}

        <div className="trip-ref-quote">
          <div className="trip-ref-quote-heading"><TripPlanIcon className="trip-ref-quote-icon"/><span>Plan Trip</span></div>
          <h3>{quoteCard?.title ?? (isMountainTrek ? "Climb with a local mountain team." : isDayTrip ? "Plan a private day around your Tanzania stay." : "Experience this northern Tanzania safari for yourself.")}</h3>
          <p>{quoteCard?.description ?? (isMountainTrek ? "Tell Victor your preferred route and dates. We’ll confirm the climb, equipment guidance and support around your plans." : isDayTrip ? "Tell Victor your date, hotel and group size. We’ll confirm the timing, pickup and final price." : "Speak with a local planner for a thoughtful first proposal built around your dates and priorities.")}</p>
          <div className="trip-ref-quote-actions">
            <a className="trip-ref-quote-button" href={quoteHref}>Request a quote <span><FigmaIcon name="detail-arrow" width={20}/></span></a>
            {quoteCard?.questionLink ?? <a className="trip-ref-quote-question" href={whatsappHref}>Ask a question</a>}
          </div>
        </div>
      </div>
    </aside>

    <div className="trip-ref-itinerary-content">
      <div className="trip-ref-itinerary-title">
        <h2>Itinerary</h2>
        <button
          className="trip-ref-itinerary-toggle"
          type="button"
          aria-expanded={allDaysOpen}
          onClick={() => setOpenDays(allDaysOpen ? new Set() : new Set(days.keys()))}
        >{allDaysOpen ? "Collapse All Days" : "Show All Days"}</button>
      </div>

      {days.map((day, index) => {
        const narrative = day.narrative || day.activities[0]?.description || day.summary;
        const activityDetails = day.activities.filter(activity => {
          const description = normaliseCopy(activity.description);
          return description && description !== normaliseCopy(narrative) && description !== normaliseCopy(day.summary);
        });
        const facts = dayFacts(day);
        const summaryAddsContext = normaliseCopy(day.summary) !== normaliseCopy(narrative);
        const dayContext = <>
          {summaryAddsContext && <p className="trip-ref-day-summary">{day.summary}</p>}
          {facts.length > 0 && <dl className="trip-ref-day-facts">
            {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>}
        </>;
        const dayPhoto = <figure data-day-photo={day.id}>
          <Image
            src={day.image || fallbackDayImages[index] || fallbackDayImages[0]}
            alt={day.imageAlt || `${day.title} safari experience`}
            fill
            quality={90}
            sizes="(max-width: 700px) calc(100vw - 24px), (max-width: 900px) calc(100vw - 74px), (max-width: 1200px) calc(100vw - 438px), (max-width: 1446px) calc(100vw - 518px), 928px"
          />
        </figure>;
        const dayCopy = <div className="trip-ref-day-copy">
          <span>What to expect</span>
          <p className="trip-ref-day-narrative">{narrative}</p>
          {activityDetails.length > 0 && <ul>
            {activityDetails.map(activity => <li key={activity.id}>
              <strong>{activity.title}</strong>
              <span>{activity.description}</span>
            </li>)}
          </ul>}
          {day.activities[0]?.location && <small>Day focus: {day.activities[0].location}</small>}
        </div>;

        return <details
          id={`day-${day.dayNumber}`}
          data-itinerary-day={day.dayNumber}
          className={day.dayNumber === highlightedDay ? "trip-ref-day--highlighted" : undefined}
          open={openDays.has(index)}
          key={day.id}
        >
          <summary onClick={event => {event.preventDefault(); toggleDay(index);}}>
            <span className="trip-ref-day-number">Day {day.dayNumber}</span>
            <span className="trip-ref-day-dot" aria-hidden="true"/>
            <span className="trip-ref-day-name">{day.title}</span>
            <Image className="trip-ref-day-chevron" src="/itinerary-assets/itinerary-chevron.svg" alt="" width={50} height={50}/>
          </summary>
          <div className="trip-ref-day-content">
            {!dayPhotoFirst && dayContext}
            <div className="trip-ref-day-experience has-both">
              {dayPhoto}
              {dayPhotoFirst ? <div className="trip-ref-day-context">{dayContext}{dayCopy}</div> : dayCopy}
            </div>
            <ItineraryAccommodation day={day} options={staysByDay?.[day.dayNumber] || []} isFinalDay={day.dayNumber === days.length} isMountainTrek={isMountainTrek}/>
            {day.dayNumber === days.length && <p className="trip-ref-dropoff-note">{day.dropOffNote || "No overnight today. This afternoon we drive back to Arusha and drop you at your accommodation."}</p>}
          </div>
        </details>;
      })}
    </div>
    {routeStops.length > 0 && <dialog
      ref={mapDialog}
      id={mapDialogId}
      className="trip-route-map-dialog"
      aria-labelledby={`${mapDialogId}-title`}
      onClose={() => setMapExpanded(false)}
      onClick={event => {if (event.target === event.currentTarget) event.currentTarget.close();}}
    >
      <header className="trip-route-map-dialog-header">
        <div><p className="trip-route-map-kicker">Interactive route</p><h2 id={`${mapDialogId}-title`}>Explore {tripTitle}</h2></div>
        <button type="button" aria-label="Close interactive map" onClick={() => mapDialog.current?.close()}>×</button>
      </header>
      {mapExpanded && <>
        <div className="trip-route-map-days" role="tablist" aria-label="Itinerary days" ref={dayTabs} onKeyDown={moveDayTab}>
          {days.map(day => <button key={day.id} type="button" role="tab" id={`${mapDialogId}-day-${day.dayNumber}`}
            aria-controls={`${mapDialogId}-day-detail`} aria-selected={day.dayNumber === selected.dayNumber}
            tabIndex={day.dayNumber === selected.dayNumber ? 0 : -1} onClick={() => selectDay(day.dayNumber)}>Day {day.dayNumber}</button>)}
        </div>
        <div className="trip-route-map-dialog-layout">
          <div className="trip-route-map-dialog-canvas">
            <SafariRouteMap stops={routeStops} dayNumbers={dayNumbers} selection={mapSelection} onSelect={setSelected} expanded/>
          </div>
          <div className="trip-route-map-dialog-sidebar" id={`${mapDialogId}-day-detail`} role="tabpanel"
            aria-labelledby={`${mapDialogId}-day-${selected.dayNumber}`} tabIndex={0} ref={dayDetails}>
            {activeDay && <div className="trip-route-map-dialog-detail" aria-live="polite">
              <p className="trip-route-map-kicker">Day {activeDay.dayNumber}</p>
              <h3>{activeDay.title}</h3>
              {showDaySummary && <p>{activeDay.summary}</p>}
              {activeNarrative && <p>{activeNarrative}</p>}
              {!activeStop && <p>This day has no marked stop on the map.</p>}
              <button type="button" onClick={() => exploreDay(activeDay.dayNumber)}>View day {activeDay.dayNumber} in the itinerary <span aria-hidden="true">→</span></button>
            </div>}
          </div>
        </div>
      </>}
    </dialog>}
  </section>;
}
