"use client";

import "leaflet/dist/leaflet.css";
import {useEffect, useRef} from "react";
import type {SafariRouteStop} from "@/features/itinerary/route-data";
import {routeStopIncludesDay} from "@/features/itinerary/route-data";

export type RouteMapSelection = {stopIndex: number; dayNumber: number};

function formatDays(days: number[]) {
  const ranges: Array<[number, number]> = [];
  for (const day of days) {
    const last = ranges.at(-1);
    if (last && day === last[1] + 1) last[1] = day;
    else ranges.push([day, day]);
  }
  return ranges.map(([first, last]) => first === last ? String(first) : `${first}–${last}`).join(", ");
}

export function SafariRouteMap({stops, dayNumbers, selection, onSelect, onExplore, expanded = false}: {
  stops: SafariRouteStop[];
  dayNumbers: number[];
  selection: RouteMapSelection | null;
  onSelect: (selection: RouteMapSelection) => void;
  onExplore?: (dayNumber: number) => void;
  expanded?: boolean;
}) {
  const canvas = useRef<HTMLDivElement>(null);
  const current = useRef({selection, onSelect, onExplore});
  const syncSelection = useRef<(selection: RouteMapSelection | null) => void>(null);

  useEffect(() => {
    current.current = {selection, onSelect, onExplore};
    syncSelection.current?.(selection);
  }, [onExplore, onSelect, selection]);

  useEffect(() => {
    const element = canvas.current;
    if (!element || !stops.length) return;
    let dispose: (() => void) | undefined;
    let disposed = false;

    import("leaflet").then(L => {
      if (disposed) return;
      const coordinates = stops.map(stop => [stop.coordinates.lat, stop.coordinates.lng] as [number, number]);
      const map = L.map(element, {
        attributionControl: true,
        dragging: expanded,
        doubleClickZoom: expanded,
        boxZoom: expanded,
        touchZoom: expanded,
        scrollWheelZoom: false,
        zoomAnimation: false,
      });

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 17,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
      }).addTo(map);
      L.polyline(coordinates, {color: "#ef8a33", dashArray: "7 8", lineCap: "round", weight: 4}).addTo(map);
      map.fitBounds(L.latLngBounds(coordinates), {
        maxZoom: expanded ? 10 : 8,
        paddingTopLeft: [42, 55],
        paddingBottomRight: [34, expanded ? 42 : 74],
      });

      const groups = new Map<string, number[]>();
      coordinates.forEach((coordinate, index) => {
        const key = coordinate.join(",");
        const indices = groups.get(key);
        if (indices) indices.push(index);
        else groups.set(key, [index]);
      });
      const markers = [...groups.values()].map(indices => {
        const days = dayNumbers.filter(day => indices.some(index => routeStopIncludesDay(stops[index], day))).sort((a, b) => a - b);
        const label = formatDays(days) || String(stops[indices[0]].dayNumber);
        const width = Math.max(32, 17 + label.length * 7);
        const badge = document.createElement("span");
        badge.textContent = label;
        badge.setAttribute("aria-hidden", "true");
        const marker = L.marker(coordinates[indices[0]], {
          title: `Day ${label} · ${stops[indices[0]].name}`,
          icon: L.divIcon({html: badge, className: "trip-route-pin", iconSize: [width, 32], iconAnchor: [width / 2, 16]}),
        }).addTo(map);
        const markerElement = marker.getElement();
        markerElement?.setAttribute("aria-label", marker.options.title ?? "Route stop");
        function selectMarker() {
          const active = current.current.selection;
          const dayNumber = active && days.includes(active.dayNumber) ? active.dayNumber : days[0] ?? stops[indices[0]].dayNumber;
          const stopIndex = active && indices.includes(active.stopIndex) ? active.stopIndex
            : indices.find(index => stops[index].dayNumber === dayNumber) ?? indices[0];
          const next = {stopIndex, dayNumber};
          updateSelection(next);
          current.current.onSelect(next);
        }
        marker.on("click", selectMarker);
        markerElement?.addEventListener("keydown", event => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          selectMarker();
        });
        return {marker, indices};
      });

      const popup = L.popup({
        offset: [0, -17], minWidth: 64, closeButton: true, closeOnEscapeKey: !expanded,
        autoPanPaddingTopLeft: [50, 12], autoPanPaddingBottomRight: [12, 39],
      });
      let shown: RouteMapSelection | null = null;

      const sizePopup = () => {
        popup.options.maxWidth = Math.max(90, Math.min(expanded ? 265 : 190, element.clientWidth - 88));
        popup.options.maxHeight = Math.max(40, Math.min(116, element.clientHeight - 95));
      };

      function updateSelection(next: RouteMapSelection | null) {
        if (next && popup.isOpen() && shown?.stopIndex === next.stopIndex && shown.dayNumber === next.dayNumber) return;
        markers.forEach(({marker, indices}) => {
          const active = next !== null && indices.includes(next.stopIndex);
          marker.getElement()?.classList.toggle("is-active", active);
          marker.getElement()?.setAttribute("aria-pressed", String(active));
          marker.setZIndexOffset(active ? 1000 : 0);
        });
        if (!next || !stops[next.stopIndex]) {
          popup.remove();
          shown = null;
          return;
        }
        const stop = stops[next.stopIndex];
        const content = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = expanded ? `Day ${next.dayNumber}` : stop.name;
        const description = document.createElement("p");
        description.textContent = expanded ? stop.name : stop.description;
        content.append(title, description);
        if (current.current.onExplore && dayNumbers.includes(next.dayNumber)) {
          const action = document.createElement("button");
          action.type = "button";
          action.textContent = "View this day →";
          action.addEventListener("click", () => current.current.onExplore?.(next.dayNumber));
          content.append(action);
        }
        sizePopup();
        popup.setLatLng(coordinates[next.stopIndex]).setContent(content).openOn(map);
        shown = next;
      }

      const resize = new ResizeObserver(() => {
        map.invalidateSize({pan: false});
        if (popup.isOpen()) {
          sizePopup();
          popup.update();
        }
      });
      resize.observe(element);
      syncSelection.current = updateSelection;
      updateSelection(current.current.selection);
      dispose = () => {
        resize.disconnect();
        syncSelection.current = null;
        map.remove();
      };
    });

    return () => {
      disposed = true;
      dispose?.();
    };
  }, [dayNumbers, expanded, stops]);

  return <div ref={canvas} className="route-map-canvas" role="region" aria-label={expanded ? "Expanded route map" : "Itinerary route map"}/>;
}
