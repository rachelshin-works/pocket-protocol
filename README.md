# Pocket Protocol: Urban Sitting

**A resting place for both the body and its data.**
Rachel Shin · CDP Colloquium II: Propose · Columbia GSAPP · Fall 2026

<!-- ![Pocket Protocol](walking%20demo.png) -->

**Live map:** `https://rachelshin-works.github.io/pocket-protocol/`  
**Final review deck (Dec 10):** [https://www.figma.com/deck/Krk3FQREOomfZRgNcn0LMt](https://www.figma.com/deck/Krk3FQREOomfZRgNcn0LMt)
**Final review poster setting (Dec 10):** [Site](https://rachelshin-works.github.io/pocket-protocol/final_representation/index.html), [Assets](https://github.com/rachelshin-works/pocket-protocol/tree/main/final_representation)

---

## Contents

- [a. Project Brief](#a-project-brief)
- [b. Project Description](#b-project-description)
- [c. Computational Methods](#c-computational-methods)
- [d. Design Methods](#d-design-methods)
- [e. System Diagram](#e-system-diagram)
- [f. Precedents](#f-precedents)
- [g. Sequence of Steps (Storyboard)](#g-sequence-of-steps-storyboard)
- [h. Proof of Concept](#h-proof-of-concept)
- [i. Data](#i-data)
- [j. Materials / Sensors](#j-materials--sensors)
- [k. Annotated Bibliography](#k-annotated-bibliography)
- [l. Final Review Deck](#l-final-review-deck)
- [Next Semester: Colloquium 3 Plan](#next-semester-colloquium-3-plan)
- [Repository Structure](#repository-structure)

---

## a. Project Brief

> **Pocket Protocol is a participatory counter-infrastructure for rest: an open-source chair sensor and a shared map that locate the gaps between New York's public technologies (its _pockets_) where both the sitting body and its data double can pause.**

**Research question:** If the city is run on public technology that surveils more, can a public technology that sees _less_ and records _less_ also become part of the city's infrastructure?

---

## b. Project Description

Sitting is the most basic act of rest in the city. Street vendors lean on crates, elders gather on folding chairs under trees, and men park abandoned office chairs outside a library and come back to them the next day. Local communities form _while_ people sit. At the same time, the sitting body is one of the most surveilled. It turns into complaints, footage, and counts, and the city often removes seating altogether (as in the MTA's removal of subway benches to "prevent the homeless from sleeping on them").

Every action the body takes in public is collected into a **digital double** that feeds the policies and systems running the city. That double never rests, and who gets recorded is not neutral: camera density in NYC tracks with the share of Black and Hispanic residents. Public technology is _in_ public, but not _of_ the public.

Pocket Protocol starts from sitting and proposes public infrastructure where the body and its data can rest together. **The chair gives rest to the body; the pocket gives rest to its data.** The project works across three scales:

- **City scale:** an atlas of 7,000+ points of public technology across the five boroughs (cameras, ALPRs, kiosks, sensors) and the pockets between them.
- **Street scale:** a portable chair and pocket sensor that signals, with light and sound, whether the current spot is watched.
- **Community scale:** a protocol of local governance in which the people who build a pocket decide where it goes and whether it is seen.

What is at stake is who decides what is visible in the city. Existing counter-maps (such as Amnesty International's _Decode Surveillance NYC_) show where we are watched. Pocket Protocol shows **where we can rest**, and leaves the decision to reveal those places to the communities that use them.

---

## c. Computational Methods

Computation here is used not to collect more data but to **design what is not collected**. The same spatial tools that power surveillance (geocoding, nearest-neighbor search, geofencing) are turned toward locating absence.

1. **Data merging and de-duplication (Python, GeoPandas):** Four public-technology sources are reprojected to UTM 18N (EPSG:32618). OSM points are de-duplicated on a 10 m grid, and OSM cameras within 20 m of a DOT camera are dropped so the same device is not counted twice. Amnesty intersections are weighted by the crowdsourced median camera count.
2. **Distance fields (SciPy** `cKDTree`**):** A grid over NYC is queried for the distance to the nearest public technology. Cells **≥ 200 m** from any point become _pockets_. A Euclidean distance transform measures how deep inside a pocket each cell is.
3. **Compression for the web:** Pocket coverage is rasterized to a 10 m grid and run-length encoded into a compact binary (`nyc_canopy_coverage.bin`), so the full-city map loads in the browser without a server.
4. **Interactive map (D3 / JavaScript):** Red points show public technology and green cells show pockets. Pocket locations stay **pixelated/blurred** by default and only become exact when a community opts in. Users can add missing devices.
5. **Embedded geofencing (Arduino, TinyGPSPlus):** The sensor smooths GPS readings (exponential moving average, HDOP filtering, hysteresis) and decides locally whether the chair is inside a watched radius, **without going online**.

The affordance is a reversal: precision is the default for public technology, and **blur, locality, and opt-in disclosure** are the defaults here.

---

## d. Design Methods

The project sits between **speculative** and **participatory/critical** design rather than problem solving. It does not try to fix surveillance or optimize where people sit. It builds a **working 1:1 prototype of a speculative public system** that asks what a public technology designed to see _less_ would look like, and then puts that system into the hands of the people most exposed to the cameras.

In terms of the Forms of Practice document, the methods open up a practice of **counter-infrastructure and community-governed tooling**:

- **Counter-mapping:** using open data and crowdsourcing to map the city's watchers, flipped from "where are we watched" to "where can we rest."
- **Open protocol / DIY making:** a chair and sensor anyone can build, documented as a build guide and protocol (inspired by the governance of NYC Mesh and Little Free Library).
- **Participatory activation:** the final output is a workshop. Participants build sensors, learn about surveillance, and take the sensor "into the wild" as their own object for finding rest.
- **Local governance:** following Ethan Zuckerman's call for digital "streets and parks," the people who build a pocket decide whether it appears on the map.

---

## e. System Diagram

```mermaid
flowchart LR
    subgraph INPUTS
        A1[DOT traffic cameras]
        A2[LinkNYC kiosks]
        A3[OSM surveillance tags]
        A4[Amnesty Decode Surveillance]
        A5[Community additions]
    end

    subgraph OPERATIONS
        B1[Merge + de-duplicate<br/>GeoPandas]
        B2[Distance field<br/>≥200 m = pocket]
        B3[Blur until community<br/>opts in]
        B4[GPS geofence<br/>on sensor]
    end

    subgraph OUTPUTS
        C1[Collective map<br/>web atlas]
        C2[Pocket sensor<br/>LED + buzzer]
        C3[Chair + build guide<br/>open protocol]
        C4[DIY workshop<br/>+ activation]
    end

    A1 & A2 & A3 & A4 --> B1 --> B2 --> B3 --> C1
    A5 --> C1
    C1 -- update --> B4 --> C2
    C2 --> C3 --> C4
    C4 -- new pockets / devices --> A5
```

**Collective map → Pocket sensor:** The crowdsourced map is updated in real time based on where people place their chairs. The sensor (GPS + board) receives map data and indicates, by **LED** and **buzzer**, whether the current spot is inside a pocket.

---

## f. Precedents

| Precedent                                                         | How it relates                                                                               | How Pocket Protocol differs                                                                                                                             |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Amnesty International, _Decode Surveillance NYC_** (2022)       | A crowdsourced counter-map of 15,000+ cameras. Its data is one of the project's core inputs. | It shows _where we are watched_. Pocket Protocol inverts it to show _where we can rest_, and hides those places unless the community chooses otherwise. |
| **OpenStreetMap surveillance tagging**                            | Volunteer-maintained mapping of cameras, ALPRs, gunshot detectors.                           | Used as a data layer; Pocket Protocol adds a physical, embodied interface (the chair).                                                                  |
| **Ethan Zuckerman, _The Case for Digital Public Infrastructure_** | Argues digital space needs "streets and parks" governed by those who use them.               | Zuckerman's examples are platform-level. This project brings DPI back to the physical street and to a basic need: rest.                                 |
| **NYC Mesh**                                                      | A community-owned network where neighbors install and govern their own nodes.                | Model for distributed, locally governed infrastructure. Here the "node" is a chair and the network is a network of absence.                             |
| **Little Free Library**                                           | A small, DIY public object, built and stewarded by whoever installs it.                      | Model for the chair as an open, replicable object with a light protocol.                                                                                |
| **Haggerty & Ericson, _The Surveillant Assemblage_**              | Defines the "data double," the body abstracted into data flows.                              | The project's core claim: if the data double never rests, rest for the data secures rest for the body.                                                  |

---

## g. Sequence of Steps (Storyboard)

1. **Observe:** People already rest by sitting or leaning in streets, under trees, by fish stands.
2. **Map:** Public technology across NYC is mapped; gaps ≥ 200 m become pockets.
3. **Build:** At a workshop, participants assemble a pocket sensor and attach it to a portable chair.
4. **Carry:** The chair goes into the city as a personal object.
5. **Sense:** The sensor glows **red + beeps** near public technology and turns **green** inside a pocket.
6. **Sit:** Someone sits and rests, with or without knowing what the light means.
7. **Add:** A missing camera or sensor is added to the collective map.
8. **Decide:** The local community chooses to **open** a pocket's exact location or keep it **blurred**.
9. **Rest:** Others find the pocket and the distributed chairs, and sit.

**Two user groups:** _those who sit and leave_ (rest happens without explanation) and _those who are curious_ (view the map, read the protocol, download the build guide).

---

## h. Proof of Concept

### 1. Public Technology Atlas (web map)

A live, client-side map (`index.html`) built on the processed datasets:

- **I. Find a pocket:** Red points = public technology; green cells = less-watched pockets.
- **II. Add to the map:** Users add cameras or sensors that are missing.
- **III. Open a pocket:** Communities near a pocket choose to reveal its exact location or keep it pixelated.
- **IV. Rest:** Check the pocket and sit on distributed chairs.

### 2. Pocket Sensor (hardware prototype)

A working GPS geofence alarm (`geofence_alarm_3v3/geofence_alarm_3v3.ino`):

- **Arduino Nano 33 IoT + ATGM336H GPS** at 3.3 V
- Inside a 50 m radius of a public-technology point → **red LED + short beep every second**
- Outside (in a pocket) → **green LED, silent**
- No GPS fix → blinking green, no sound
- Smoothing and false-alarm prevention: HDOP filter (≤ 2.5), exponential moving average (α = 0.2), 3 m hysteresis, 5 s delay before switching state
- Optional button sets the current location as the geofence center for field testing
- Tested on site around Columbia's Morningside campus

### 3. Analysis

- **7,273** public-technology points across the five boroughs after merging and de-duplication
- Camera density per 1,000 residents compared against % Black or Hispanic population by borough: who gets recorded is not neutral
- Distance-to-nearest-pocket analysis by source (Amnesty, OSM, LinkNYC, DOT)

### 4. Motion / visual studies

Rendered walking-body studies (`exports/walking-demo/`) visualizing the body and its pixelated data double moving through watched and unwatched space.

### What I learned

- Pocket boundaries depend heavily on which dataset is trusted. Amnesty's crowdsourced counts and OSM tags overlap unevenly, so de-duplication rules shape where rest appears.
- Consumer GPS drifts several meters in Manhattan's street canyons, so smoothing and hysteresis are needed to avoid the chair "flickering" between states.
- A public map of unwatched places can itself become a surveillance tool. This is why blur-by-default and community opt-in are core to the protocol, not features.

---

## i. Data

| Dataset                                                                                                                   | Use                                                   | Provenance & politics                                                                                                                                               |
| ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **NYC DOT Traffic Cameras** (`cameras.json`, online only) — 897 points                                                    | Public technology layer                               | Published by the City for traffic monitoring; live feeds are publicly viewable, so the "watching" is itself public and re-usable.                                   |
| **LinkNYC Kiosk Locations** (NYC Open Data) — 2,244 live kiosks                                                           | Public technology layer                               | Framed as free Wi-Fi and charging, but kiosks carry cameras and sensors and are run by a private consortium. A public amenity that is also a data-collection point. |
| **OpenStreetMap surveillance tags** (`OSM_surveillance.geojson`) — 1,690 points incl. ALPR, cameras, gunshot detectors    | Public technology layer                               | Volunteer-maintained and uneven: coverage reflects where mappers walk, not where devices are.                                                                       |
| **Amnesty International, Decode Surveillance NYC** (`counts_per_intersections.csv`) — 2,442 intersections / 5,274 cameras | Public technology layer (weighted by median count)    | Crowdsourced by volunteers tagging Google Street View panoramas. An explicit counter-surveillance and racial-justice dataset.                                       |
| **NYC Borough Boundaries, Parks Properties, DOT Pedestrian Plazas, Planimetric Sidewalks, 2020 Census Blocks**            | Land mask, public-space layer, demographic comparison | Official City data; defines what counts as "public space" from the City's point of view.                                                                            |
| **Community additions** (via map)                                                                                         | Living update layer                                   | Contributed by users; governed by the protocol, not by the City.                                                                                                    |

**Derived files:** `dataset.json` (points + distance fields), `nyc_canopy_coverage.geojson/.bin` (pocket coverage), `nyc_public_spaces_display.geojson`.

| Source                                                         | Points | Devices |
| -------------------------------------------------------------- | -----: | ------: |
| Amnesty camera                                                 |  2,442 |   5,274 |
| LinkNYC kiosk                                                  |  2,244 |   2,244 |
| OSM ALPR                                                       |  1,187 |   1,187 |
| DOT camera                                                     |    897 |     897 |
| OSM camera                                                     |    374 |     374 |
| OSM other (unknown, gunshot detector, sensor, guard, combined) |    129 |     129 |

---

## j. Materials / Sensors

| Component                                           | Role                                                         |
| --------------------------------------------------- | ------------------------------------------------------------ |
| Arduino Nano 33 IoT (current) → **ESP32** (planned) | Microcontroller; ESP32 for map updates over Wi-Fi            |
| ATGM336H GPS module                                 | Location                                                     |
| Red + green LEDs (100 Ω)                            | Visual signal: watched / pocket                              |
| Piezo buzzer via 2N3904 transistor (1 kΩ)           | Audio signal near public technology                          |
| Push button                                         | Set geofence center (field testing)                          |
| Custom PCB (planned, Jan)                           | Smaller, reproducible board for the workshop                 |
| Portable chair + enclosure                          | The body's interface; exterior design to be finalized in Feb |

**Libraries / tools:** TinyGPSPlus, Python (GeoPandas, Shapely, SciPy, NumPy, rasterio, pyproj), Jupyter, D3.js, After Effects (motion studies).

---

## k. Annotated Bibliography

1. **Zuckerman, Ethan. "The Case for Digital Public Infrastructure." Knight First Amendment Institute, 2020.**

   Argues that digital life needs public spaces, like streets and parks, governed by those who use them. It frames the project's "who decides" layer and the choice of an open protocol as the form of DPI.

2. **Haggerty, Kevin D., and Richard V. Ericson. "The Surveillant Assemblage." _British Journal of Sociology_ 51, no. 4 (2000).**

   Introduces the "data double," the body broken into data flows and reassembled elsewhere. This is the conceptual basis for the claim that rest is needed by both the body and its data.

3. **Amnesty International. _Decode Surveillance NYC: Methodology Note_. 2022.**

   Documents how volunteers counted cameras at NYC intersections and links camera exposure to race. It is both a data source and the counter-map this project inverts.

4. **Whyte, William H. _The Social Life of Small Urban Spaces_. 1980.**

   Shows that movable chairs let people make public space their own. Supports the portable chair as the medium of the project.

5. **Browne, Simone. _Dark Matters: On the Surveillance of Blackness_. Duke University Press, 2015.**

   Traces how surveillance falls unevenly on Black bodies. Grounds the project's attention to who is recorded and who is most in need of pockets.

6. **News coverage of the MTA's removal of subway benches "to prevent the homeless from sleeping on them."**

   An example of the city eliminating places to sit. Shows hostile design as the flip side of surveillance.

---

## l. Final Review Deck

- Dec 10 Propose deck: [Slide](https://www.figma.com/deck/Krk3FQREOomfZRgNcn0LMt)
- Earlier reviews: _Explore_ (Nov 11)[Slide](https://drive.google.com/file/d/1uqJOXe4PG7zMQimC4WDSfL6zXbBkVZqO/view?usp=sharing), _Explain_ (Oct 14) [Slide](https://drive.google.com/file/d/1RlJvPDQd_WSlgzdiL7P9ucy1CSziyDvF/view?usp=sharing)

---

## Next Semester: Colloquium III Plan

**Final goal:** a DIY sensor workshop and activation.

- **Audience:** people most exposed to surveillance cameras; GSAPP students interested in community engagement
- **Outreach:** word of mouth, community boards
- **Workshop:** building the sensor, learning about surveillance
- **Activation:** bringing the sensor into the wild as your own object for finding rest

| Month | Technical                                                    | Workshop / Activation                    |
| ----- | ------------------------------------------------------------ | ---------------------------------------- |
| Jan   | Sensor stabilization; circuit/sensor confirmation; order PCB | Reflection                               |
| Feb   | Build PCB board; complete exterior design                    | —                                        |
| Mar   | Complete basic fabrication                                   | Graphic material (leaflet); PR, outreach |
| Apr   | —                                                            | Execution                                |
| May   | —                                                            | Reflection                               |

**Tasks**

- Moving from a fixed geofence to live map updates on the device (ESP32 + Wi-Fi sync, with as little data leaving the chair as possible)
- How crowdsourced additions are moderated without recreating a surveillance map (misuse risk)
- How communities decide together to open or blur a pocket, in practice

---

## Repository Structure

```
├── index.html                    # Pocket Protocol web map
├── mapping.ipynb                 # Data merging, de-duplication, pocket analysis
├── scripts/
│   ├── build_dataset.py          # Export points + distance fields for D3
│   ├── build_canopy_grid.py      # 10 m pocket grid → run-length-encoded .bin
│   └── build_public_spaces.py    # Simplified public-space layer
├── geofence_alarm_3v3/
│   └── geofence_alarm_3v3.ino    # Pocket sensor firmware
├── data/                         # Source + derived datasets
├── exports/walking-demo/         # Motion studies
└── img/                          # Photos, illustrations, animations
```
