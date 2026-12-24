import type { Extras } from "../stage";
import * as agent from "./agent";
import * as boltBots from "./bolt-bots";
import * as deliveryEmpire from "./delivery-empire";
import * as goldRatesPakistan from "./gold-rates-pakistan";
import * as islandMart from "./island-mart";
import * as marukit from "./marukit";
import * as miloWellness from "./milo-wellness";
import * as oddcity from "./oddcity";
import * as openpocketPos from "./openpocket-pos";
import * as penguinScoops from "./penguin-scoops";
import * as pipTalk from "./pip-talk";
import * as rickshaw from "./rickshaw";
import * as savenest from "./savenest";
import * as scrapToSupercar from "./scrap-to-supercar";
import * as tinyAirportTycoon from "./tiny-airport-tycoon";
import * as volumeBooster from "./volume-booster";

/** How each toy moves, and the real pictures on its screens. */
export const extras: Record<string, Extras> = { agent, "bolt-bots": boltBots, "delivery-empire": deliveryEmpire, "gold-rates-pakistan": goldRatesPakistan, "island-mart": islandMart, marukit, "milo-wellness": miloWellness, oddcity, "openpocket-pos": openpocketPos, "penguin-scoops": penguinScoops, "pip-talk": pipTalk, rickshaw, savenest, "scrap-to-supercar": scrapToSupercar, "tiny-airport-tycoon": tinyAirportTycoon, "volume-booster": volumeBooster };
