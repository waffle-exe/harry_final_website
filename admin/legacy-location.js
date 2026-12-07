// Repair the reported Jammu record on read. A staff-selected pin always wins.
// Bounds cover the old western Black Sea pin, well outside Jammu and Kashmir.
export function repairLegacyLocation(item) {
  if (item.locationLabel || String(item.name || "").trim().toLowerCase() !== "jammu") return item;
  if (+item.lat >= 40 && +item.lat <= 47 && +item.lng >= 24 && +item.lng <= 32) {
    // GeoNames 1269321, Jammu city centre.
    return {...item,lat:32.73528,lng:74.86167,locationLabel:"Jammu, Jammu and Kashmir, India"};
  }
  return item;
}
