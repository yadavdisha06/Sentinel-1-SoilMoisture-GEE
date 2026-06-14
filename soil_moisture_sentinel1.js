/*
  Sentinel-1 SAR-based Soil Moisture Estimation
  ------------------------------------------------
  Author: Disha Yadav
  Context: Hydrological characterisation of a Lesser Himalayan
           forested catchment, National Institute of Hydrology, Roorkee

  Description:
  This script processes Sentinel-1 GRD (VV, VH polarisation) imagery
  in Google Earth Engine to derive a relative soil moisture index
  using a change-detection approach (Wagner et al., 1999 style),
  where backscatter is normalised between dry and wet reference
  conditions for a given Area of Interest (AOI).

  Output:
  - Time series of relative soil moisture (0-1 scale)
  - Exportable raster layers per date
*/

// ---------------------------------------------------------
// 1. Define Area of Interest (AOI)
// ---------------------------------------------------------
// Replace with your catchment boundary shapefile/asset
var aoi = ee.Geometry.Rectangle([78.00, 30.00, 78.50, 30.50]); // example bounding box

// ---------------------------------------------------------
// 2. Load Sentinel-1 GRD Collection
// ---------------------------------------------------------
var s1 = ee.ImageCollection('COPERNICUS/S1_GRD')
  .filterBounds(aoi)
  .filter(ee.Filter.eq('instrumentMode', 'IW'))
  .filter(ee.Filter.listContains('transmitterReceiverPolarisation', 'VV'))
  .filter(ee.Filter.listContains('transmitterReceiverPolarisation', 'VH'))
  .filter(ee.Filter.eq('orbitProperties_pass', 'DESCENDING'))
  .select(['VV', 'VH']);

// ---------------------------------------------------------
// 3. Define analysis period
// ---------------------------------------------------------
var startDate = '2023-01-01';
var endDate   = '2023-12-31';

var s1Filtered = s1.filterDate(startDate, endDate);

print('Number of Sentinel-1 images:', s1Filtered.size());

// ---------------------------------------------------------
// 4. Speckle filtering (simple focal mean smoothing)
// ---------------------------------------------------------
function speckleFilter(image) {
  return image.focal_mean(30, 'circle', 'meters')
               .copyProperties(image, ['system:time_start']);
}

var s1Smoothed = s1Filtered.map(speckleFilter);

// ---------------------------------------------------------
// 5. Estimate dry and wet reference backscatter (VV band)
// ---------------------------------------------------------
// Dry reference: 5th percentile, Wet reference: 95th percentile
var vvCollection = s1Smoothed.select('VV');

var dryRef = vvCollection.reduce(ee.Reducer.percentile([5])).rename('VV_dry');
var wetRef = vvCollection.reduce(ee.Reducer.percentile([95])).rename('VV_wet');

// ---------------------------------------------------------
// 6. Compute Relative Soil Moisture Index per image
// ---------------------------------------------------------
// SM_index = (sigma0 - sigma0_dry) / (sigma0_wet - sigma0_dry)
function computeSoilMoisture(image) {
  var vv = image.select('VV');
  var smIndex = vv.subtract(dryRef)
                   .divide(wetRef.subtract(dryRef))
                   .rename('SM_index')
                   .clamp(0, 1);
  return smIndex.copyProperties(image, ['system:time_start']);
}

var smCollection = s1Smoothed.map(computeSoilMoisture);

// ---------------------------------------------------------
// 7. Visualise mean soil moisture for the period
// ---------------------------------------------------------
var meanSM = smCollection.mean().clip(aoi);

Map.centerObject(aoi, 9);
Map.addLayer(meanSM, {min: 0, max: 1, palette: ['brown', 'yellow', 'blue']}, 'Mean Soil Moisture Index');

// ---------------------------------------------------------
// 8. Extract time series for a point of interest
// ---------------------------------------------------------
var point = ee.Geometry.Point([78.25, 30.25]); // example point within AOI

var timeSeries = smCollection.map(function(image) {
  var value = image.reduceRegion({
    reducer: ee.Reducer.mean(),
    geometry: point,
    scale: 10
  }).get('SM_index');

  return ee.Feature(null, {
    'date': image.date().format('YYYY-MM-dd'),
    'soil_moisture_index': value
  });
});

print('Soil Moisture Time Series:', timeSeries);

// ---------------------------------------------------------
// 9. Export time series as CSV (run via Tasks tab)
// ---------------------------------------------------------
Export.table.toDrive({
  collection: ee.FeatureCollection(timeSeries),
  description: 'SoilMoisture_TimeSeries_Sentinel1',
  fileFormat: 'CSV'
});
