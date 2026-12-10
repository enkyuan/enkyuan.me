// @ts-nocheck -- Bun test globals are available at runtime, outside the app's TypeScript config.
import { expect, test } from "bun:test";
import { get } from "svelte/store";
import {
  describeGeolocationError,
  GEOLOCATION_OPTIONS,
  requestCurrentPosition,
  useLocation,
} from "../../../src/lib/hooks/location";
import { createWorldGrid } from "../../../src/lib/utils/map";

const locationHook = await Bun.file(
  new URL("../../../src/lib/hooks/location.ts", import.meta.url),
).text();
const appHtml = await Bun.file(new URL("../../../src/app.html", import.meta.url)).text();

test("connects the visiting browser's live coordinates to the map", () => {
  expect(locationHook).toContain("export function useLocation(");
  expect(locationHook).toContain("const location = writable<Location>(");
  expect(locationHook).not.toContain("$state");
  expect(locationHook).toContain("onMount(() => {");
  expect(locationHook).toContain("void locate();");
  expect(locationHook).toContain("requestCurrentPosition(navigator.geolocation)");
  expect(locationHook).toContain("const latitude = position.coords.latitude;");
  expect(locationHook).toContain("const longitude = position.coords.longitude;");
  expect(locationHook).toContain("reverseGeocode(latitude, longitude)");
  expect(locationHook).toContain(
    "findLocationCluster(cells, latitude, longitude, { precisionFactor })",
  );
  expect(locationHook).toContain("createLocationGradient(cells, cluster)");
  expect(appHtml).toContain("connect-src 'self' https://corsproxy.io https://geocode.arcgis.com;");
  expect(locationHook).not.toContain("localStorage");
  expect(locationHook).not.toContain("sessionStorage");
});

test("classifies browser geolocation failures by retryability", () => {
  expect(describeGeolocationError({ code: 1 })).toMatchObject({
    kind: "permission-denied",
    retryable: true,
    hint: "Allow access in settings, then tap to retry",
  });
  expect(describeGeolocationError({ code: 2 })).toMatchObject({
    kind: "position-unavailable",
    retryable: true,
  });
  expect(describeGeolocationError({ code: 3 })).toMatchObject({
    kind: "timeout",
    retryable: true,
  });
  expect(GEOLOCATION_OPTIONS).toEqual({
    enableHighAccuracy: false,
    maximumAge: 300_000,
    timeout: 10_000,
  });
});

test("allows a transient geolocation failure to succeed on retry", async () => {
  const position = {
    coords: { latitude: 33.102, longitude: -96.817 },
    timestamp: Date.now(),
  };
  let attempts = 0;
  const geolocation = {
    getCurrentPosition(success, failure, options) {
      expect(options).toEqual(GEOLOCATION_OPTIONS);
      attempts += 1;
      if (attempts === 1) {
        failure({ code: 2 });
        return;
      }
      success(position);
    },
  };

  const firstResult = await requestCurrentPosition(geolocation).then(
    () => undefined,
    (error) => error,
  );
  expect(firstResult).toMatchObject({ code: 2 });
  expect(await requestCurrentPosition(geolocation)).toBe(position);
  expect(attempts).toBe(2);
});

// Value: protects=location state survives provider and animation failures and serializes retries;
// fails_when=coordinates disappear on geocoder failure or an optional animation reports GPS failure;
// why_new=source-string checks do not execute the state transitions; seam=none;
// no_claim=uses Svelte server lifecycle and browser API fixtures, not browser permission or rendering proof.
test("preserves usable coordinates through failures and serializes location retries", async () => {
  const descriptors = new Map(
    ["navigator", "document", "fetch"].map((name) => [
      name,
      Object.getOwnPropertyDescriptor(globalThis, name),
    ]),
  );
  const setGlobal = (name, value) =>
    Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  const cells = createWorldGrid();
  const position = { coords: { latitude: 48.8566, longitude: 2.3522, accuracy: 50 } };
  try {
    setGlobal("document", {});
    setGlobal("navigator", {});
    let hook = useLocation(
      cells,
      () => false,
      () => undefined,
    );
    await hook.locate();
    expect(get(hook.location)).toMatchObject({
      state: "error",
      failure: { kind: "unsupported", retryable: false },
    });

    for (const code of [1, 2, 3]) {
      setGlobal("navigator", {
        geolocation: {
          getCurrentPosition(_success, failure) {
            failure({ code });
          },
        },
      });
      hook = useLocation(
        cells,
        () => false,
        () => undefined,
      );
      await hook.locate();
      expect(get(hook.location)).toMatchObject({ state: "error", failure: { retryable: true } });
    }

    let releasePosition;
    let calls = 0;
    setGlobal("navigator", {
      geolocation: {
        getCurrentPosition(success) {
          calls++;
          releasePosition = success;
        },
      },
    });
    setGlobal("fetch", async () => {
      throw new TypeError("Offline");
    });
    hook = useLocation(
      cells,
      () => false,
      () => undefined,
    );
    const first = hook.locate();
    await hook.locate();
    expect(calls).toBe(1);
    expect(get(hook.location).state).toBe("locating");
    releasePosition(position);
    await first;
    expect(get(hook.location)).toMatchObject({
      state: "located",
      latitude: 48.8566,
      longitude: 2.3522,
      failure: { kind: "geocoding", retryable: true },
    });
    expect(get(hook.location).highlightedCells.length).toBeGreaterThan(0);

    setGlobal(
      "fetch",
      async () =>
        new Response(
          JSON.stringify({ address: { City: "Paris", CntryName: "France", CountryCode: "FR" } }),
        ),
    );
    const retry = hook.locate();
    expect(calls).toBe(2);
    releasePosition(position);
    await retry;
    expect(get(hook.location)).toMatchObject({
      state: "located",
      place: "Paris",
      countryCode: "FR",
      failure: undefined,
    });

    for (const [address, expected] of [
      [{ Region: "Île-de-France" }, { place: "Île-de-France", countryCode: "" }],
      [
        { CntryName: "Atlantis", CountryCode: "ZZZ" },
        { place: "Atlantis", countryCode: "" },
      ],
    ]) {
      setGlobal("fetch", async () => new Response(JSON.stringify({ address })));
      const refresh = hook.locate();
      releasePosition(position);
      await refresh;
      expect(get(hook.location)).toMatchObject({ state: "located", ...expected });
    }
    setGlobal(
      "fetch",
      async () =>
        new Response(
          JSON.stringify({ address: { City: "Paris", CntryName: "France", CountryCode: "FRA" } }),
        ),
    );

    setGlobal("navigator", {
      geolocation: {
        getCurrentPosition(success) {
          success(position);
        },
      },
    });
    for (const documentFixture of [
      {
        startViewTransition() {
          throw new DOMException("Unavailable", "InvalidStateError");
        },
      },
      {
        startViewTransition(update) {
          return { finished: Promise.resolve().then(update) };
        },
      },
      {},
    ]) {
      setGlobal("document", documentFixture);
      hook = useLocation(
        cells,
        () => true,
        () => undefined,
      );
      await hook.locate();
      expect(get(hook.location)).toMatchObject({
        state: "located",
        place: "Paris",
        countryCode: "FR",
        failure: undefined,
      });
    }
    for (const animate of [
      () => ({ finished: Promise.resolve() }),
      () => {
        throw new TypeError("Animation unavailable");
      },
    ]) {
      const pill = {
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 200, height: 54 }),
        animate,
      };
      hook = useLocation(
        cells,
        () => true,
        () => pill,
      );
      await hook.locate();
      expect(get(hook.location)).toMatchObject({
        state: "located",
        place: "Paris",
        failure: undefined,
      });
    }
  } finally {
    for (const [name, descriptor] of descriptors) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  }
});

// Value: protects=an actionable retry starts a native request while an old badge animation is pending;
// fails_when=the request lock lasts until cosmetic animation completion; why_new=existing retries await the previous locate call;
// seam=none; no_claim=deferred WAAPI fixtures test orchestration, not native animation timing or permission UI.
test("starts an actionable retry before the previous error animation finishes", async () => {
  const descriptors = new Map(
    ["navigator", "document", "fetch"].map((name) => [
      name,
      Object.getOwnPropertyDescriptor(globalThis, name),
    ]),
  );
  const setGlobal = (name, value) =>
    Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  let releaseAnimation;
  let animationStarted;
  const pendingAnimation = new Promise((resolve) => {
    releaseAnimation = resolve;
  });
  const started = new Promise((resolve) => {
    animationStarted = resolve;
  });
  let animationCalls = 0;
  let nativeCalls = 0;
  let first;
  let second;
  const pill = {
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 200, height: 54 }),
    animate() {
      animationCalls++;
      animationStarted();
      return {
        finished: animationCalls === 1 ? pendingAnimation : Promise.resolve(),
        cancel: () => releaseAnimation(),
      };
    },
  };
  try {
    setGlobal("document", {});
    setGlobal("navigator", {
      geolocation: {
        getCurrentPosition(success, failure) {
          nativeCalls++;
          if (nativeCalls === 1) failure({ code: 1 });
          else success({ coords: { latitude: 48.8566, longitude: 2.3522, accuracy: 50 } });
        },
      },
    });
    setGlobal(
      "fetch",
      async () => new Response(JSON.stringify({ address: { City: "Paris", CountryCode: "FRA" } })),
    );
    const hook = useLocation(
      createWorldGrid(),
      () => true,
      () => pill,
    );
    first = hook.locate();
    await started;
    expect(get(hook.location)).toMatchObject({ state: "error", failure: { retryable: true } });
    second = hook.locate();
    expect(nativeCalls).toBe(2);
    releaseAnimation();
    await Promise.all([first, second]);
    expect(get(hook.location)).toMatchObject({
      state: "located",
      place: "Paris",
      countryCode: "FR",
    });
  } finally {
    releaseAnimation();
    await Promise.allSettled([first, second]);
    for (const [name, descriptor] of descriptors) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  }
});
