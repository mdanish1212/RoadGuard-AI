# Pakistan-wide live-data source assessment

## Initial findings

| Data requirement | Candidate source | Integration implication | URL |
|---|---|---|---|
| Live weather and forecasts | OpenWeather API | Supports current conditions and forecasts; the provider advertises a road-risk API. A key and acceptable commercial terms must be confirmed before production use. | https://openweathermap.org/api |
| Live traffic, speed, and incidents | TomTom Traffic APIs | Provides real-time and historical traffic analysis, incident reporting, and road-speed data according to its product page. Pakistan coverage and commercial eligibility must be verified directly with the provider. | https://www.tomtom.com/products/traffic-apis/ |
| Historical crash seed data | Rawalpindi-Punjab Road Traffic Accident Dataset | The catalog describes collisions from 2020 through July 2023; this can inform a limited pilot/model-training dataset but is not nationwide or live. | https://search.dataone.org/view/sha256%3A139bd33918cf074bcef521a62645849a9e01203e002fa5b5f3c927922fdb1b58 |
| National road-safety context | Pakistan Road Crash Data Review & Reporting | Useful for understanding governance and coverage limitations. It does not itself establish a public nationwide real-time incident feed. | https://aprso.org/publications/pakistan-road-crash-data-review-reporting-status-recommendations |
| National road-safety baseline | Asian Transport Observatory Pakistan Road Safety Profile 2025 | Useful for contextual road-safety facts and policy reporting; not a live operational feed. | https://asiantransportobservatory.org/analytical-outputs/roadsafetyprofiles/pakistan-road-safety-profile-2025/ |

## Design boundary

Pakistan-wide map and weather context can be delivered with globally available providers. A claim of Pakistan-wide **live incident or predictive-risk coverage** requires a verified feed or user-provided partnership/API for each data category. Until then, the application must show source freshness, coverage, and a clearly labeled non-ML/rules-based index where an approved model endpoint is unavailable.
