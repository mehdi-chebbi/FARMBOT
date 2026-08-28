import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from 'nestjs-prisma';
import sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class SatelliteImagesService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Compute start and end dates (Monday–Sunday) for a given reference date.
   */

  private getStartAndEndDates(referenceDate: Date, weekOffset = 0) {
    const day = referenceDate.getDay(); // 0=Sun ... 6=Sat
    const diffToMonday = (day === 0 ? -6 : 1) - day;

    // Monday
    const monday = new Date(referenceDate);
    monday.setDate(referenceDate.getDate() + diffToMonday + weekOffset * -7);
    monday.setHours(0, 0, 0, 0); // ⬅️ بداية اليوم

    // Sunday
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999); // ⬅️ نهاية اليوم

    return { start_date: monday, end_date: sunday };
  }

  private unescapeEvalscript(escapedScript: string) {
    return escapedScript.replace(/\\n/g, '\n').replace(/\\"/g, '"');
  }

  private async saveToStaticServer(
    start_date: Date,
    end_date: Date,
    field_id: number,
    buffer: Buffer,
    fileName: string,
  ): Promise<string> {
    const endStr = new Date(end_date).toISOString().split('T')[0];
    const startStr = new Date(start_date).toISOString().split('T')[0];
    console.log('before folder');

    const folderPath = path.join(
      __dirname,
      '../../../uploads/satellite-images',
      `field_${field_id}`,
      `${startStr}_${endStr}`,
    );

    fs.mkdirSync(folderPath, { recursive: true });

    const filePath = path.join(folderPath, fileName);
    fs.writeFileSync(filePath, buffer);
    console.log('after folder');

    return `/uploads/satellite-images/field_${field_id}/${startStr}_${endStr}/${fileName}`;
  }

  /**
   * Main entrypoint for adding satellite images.
   */
  async addSatelliteImages(
    userId: number,
    fieldId: number,
    coordinates: number[][][],
  ) {
    console.log('Starting addSatelliteImages...');

    const user = await this.prisma.user.findUnique({
      where: { userId },
    });
    const farm = await this.prisma.farm.findFirst({
      where: { userId, farmId: fieldId },
    });
    if (!coordinates) {
      throw new HttpException(
        'coordinates body not found',
        HttpStatus.BAD_REQUEST,
      );
    }
    if (!farm?.coordinates) {
      throw new HttpException(
        'coordinates farm not found',
        HttpStatus.BAD_REQUEST,
      );
    }
    coordinates = JSON.parse(farm?.coordinates || '').map(([lon, lat]) => [
      lat,
      lon,
    ]);
    if (
      coordinates.length > 0 &&
      JSON.stringify(coordinates[0]) !==
        JSON.stringify(coordinates[coordinates.length - 1])
    ) {
      coordinates.push(coordinates[0]);
    }
    console.log(
      '===========================',
      coordinates,
      '=========================',
    );
    if (!user) {
      console.error('User not found');
      throw new HttpException('User not found', HttpStatus.BAD_REQUEST);
    }

    console.log(`User found: ${user.userId}`);

    let weekOffset = 0;
    let images: any[] = [];
    let foundValidImage = false;
    const maxWeekOffset = 1;
    const today = new Date();
    while (!foundValidImage && weekOffset <= maxWeekOffset) {
      const { start_date, end_date } = this.getStartAndEndDates(
        today,
        weekOffset,
      );
      console.log(`Checking for images between ${start_date} and ${end_date}`);

      // Check if images for this week already exist
      const existingImages = await this.prisma.satelliteImages.findMany({
        where: {
          farmId: fieldId,
          startDate: new Date(start_date).toISOString(),
          endDate: new Date(end_date).toISOString(),
        },
      });

      const coordsChanged = existingImages.some((img) => {
        let oldCoords: any[] = [];

        if (img.data) {
          if (typeof img.data === 'string') {
            try {
              oldCoords = JSON.parse(img.data);
            } catch (err) {
              console.error('Failed to parse existing image coordinates', err);
            }
          } else if (Array.isArray(img.data)) {
            oldCoords = img.data;
          } else {
            console.warn('Unexpected type for img.data:', typeof img.data);
          }
        }

        return JSON.stringify(oldCoords) !== JSON.stringify(coordinates);
      });

      if (existingImages.length > 0 && !coordsChanged) {
        return { weekOffset, images: existingImages };
      }
      console.log(
        'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
      );

      const { tokenJson, evalscripts } = await this.sentinel();
      if (!tokenJson?.access_token) {
        console.error('Failed to get Sentinel token');
        throw new HttpException(
          'Failed to get Sentinel token',
          HttpStatus.UNAUTHORIZED,
        );
      }

      const access_token = tokenJson.access_token;
      console.log('Sentinel token acquired');

      for (const type of Object.keys(evalscripts)) {
        try {
          console.log(`Fetching images for type: ${type}`);

          const response = await fetch(
            'https://services.sentinel-hub.com/api/v1/process',
            {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${access_token}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                input: {
                  bounds: {
                    geometry: {
                      type: 'Polygon',
                      coordinates: [coordinates],
                    },
                  },
                  data: [
                    {
                      type: 'S2L2A',
                      dataFilter: {
                        timeRange: {
                          from: start_date.toISOString(),
                          to: end_date.toISOString(),
                        },
                        mosaickingOrder: 'mostRecent',
                      },
                      processing: { upsampling: 'BILINEAR' },
                    },
                  ],
                },
                output: {
                  width: 1080,
                  height: 1080,
                  upsampling: 'BILINEAR',
                  responses: [
                    { identifier: 'default', format: { type: 'image/png' } },
                  ],
                },
                evalscript: this.unescapeEvalscript(evalscripts[type]),
              }),
            },
          );

          console.log('Sentinel response status:', response.status);

          if (!response.ok) {
            const errText = await response.text();
            console.error('Sentinel API error:', errText);
            images.push({ type, error: `Sentinel API error: ${errText}` });
            continue;
          }

          const buffer = Buffer.from(await response.arrayBuffer());
          console.log('Image buffer received');

          const { data } = await sharp(buffer)
            .raw()
            .toBuffer({ resolveWithObject: true });

          const isBlank = data.every((v) => v === 0);
          const lowQuality = buffer.length < 10000;

          if (isBlank || lowQuality) {
            console.log(
              `Image is blank or low quality: isBlank = ${isBlank}, lowQuality = ${lowQuality}`,
            );
            images.push({ type, isBlank, lowQuality });
            continue;
          }

          const fileName = `${type}_${uuidv4()}.png`;
          const staticUrl = await this.saveToStaticServer(
            start_date,
            end_date,
            fieldId,
            buffer,
            fileName,
          );

          console.log('Saving image to static server...');
          if (!isBlank || !lowQuality) {
            const image = await this.prisma.satelliteImages.create({
              data: {
                farmId: fieldId,
                data: JSON.stringify(coordinates),
                imageUrl: staticUrl,
                type,
                startDate: new Date(start_date).toISOString(),
                endDate: new Date(end_date).toISOString(),
              },
            });

            console.log('Image saved to database:', image);
            images.push(image);
            foundValidImage = true;
          }
        } catch (err: any) {
          console.error(`Error processing type ${type}:`, err);
          images.push({ type, error: err.message });
        }
      }

      if (!foundValidImage) {
        console.log(
          `No valid images found for week offset ${weekOffset}, incrementing...`,
        );
        weekOffset++;
      }
    }

    console.log('Finished addSatelliteImages');
    return { weekOffset, images };
  }

  /**
   * Request token + prepare evalscripts
   */

  private async sentinel() {
    // Fetch users and their farms/fields

    const ndviEvalscript = `//VERSION=3
  
     function setup() {
       return {
         input: ["B04", "B08", "SCL", "dataMask"],
         output: [
           { id: "default", bands: 4 },
           { id: "index", bands: 1, sampleType: "FLOAT32" },
           { id: "eobrowserStats", bands: 2, sampleType: "FLOAT32" },
           { id: "dataMask", bands: 1 }
         ]
       };
     }
     
     function evaluatePixel(samples) {
       let val = index(samples.B08, samples.B04);
       let imgVals = null;
       const indexVal = samples.dataMask === 1 ? val : NaN;
     
       if (val < -0.5) imgVals = [0.05, 0.05, 0.05, samples.dataMask];
       else if (val < -0.2) imgVals = [0.75, 0.75, 0.75, samples.dataMask];
       else if (val < -0.1) imgVals = [0.86, 0.86, 0.86, samples.dataMask];
       else if (val < 0) imgVals = [0.92, 0.92, 0.92, samples.dataMask];
       else if (val < 0.025) imgVals = [1, 0.98, 0.8, samples.dataMask];
       else if (val < 0.05) imgVals = [0.93, 0.91, 0.71, samples.dataMask];
       else if (val < 0.075) imgVals = [0.87, 0.85, 0.61, samples.dataMask];
       else if (val < 0.1) imgVals = [0.8, 0.78, 0.51, samples.dataMask];
       else if (val < 0.125) imgVals = [0.74, 0.72, 0.42, samples.dataMask];
       else if (val < 0.15) imgVals = [0.69, 0.76, 0.38, samples.dataMask];
       else if (val < 0.175) imgVals = [0.64, 0.8, 0.35, samples.dataMask];
       else if (val < 0.2) imgVals = [0.57, 0.75, 0.32, samples.dataMask];
       else if (val < 0.25) imgVals = [0.5, 0.7, 0.28, samples.dataMask];
       else if (val < 0.3) imgVals = [0.44, 0.64, 0.25, samples.dataMask];
       else if (val < 0.35) imgVals = [0.38, 0.59, 0.21, samples.dataMask];
       else if (val < 0.4) imgVals = [0.31, 0.54, 0.18, samples.dataMask];
       else if (val < 0.45) imgVals = [0.25, 0.49, 0.14, samples.dataMask];
       else if (val < 0.5) imgVals = [0.19, 0.43, 0.11, samples.dataMask];
       else if (val < 0.55) imgVals = [0.13, 0.38, 0.07, samples.dataMask];
       else if (val < 0.6) imgVals = [0.06, 0.33, 0.04, samples.dataMask];
       else imgVals = [0, 0.27, 0, samples.dataMask];
       
       return {
         default: imgVals,
         index: [indexVal],
         eobrowserStats: [val, isCloud(samples.SCL) ? 1 : 0],
         dataMask: [samples.dataMask]
       };
     }
     
     function isCloud(scl) {
       if (scl == 3) return false;
       if (scl == 9) return true;
       if (scl == 8) return true;
       if (scl == 7) return false;
       if (scl == 10) return true;
       if (scl == 11) return false;
       if (scl == 1) return false;
       if (scl == 2) return false;
       return false;
     }`;
    const moistureEvalscriptEscaped = `//VERSION=3\\nconst moistureRamps = [\\n    [-0.8, 0x800000],\\n    [-0.24, 0xff0000],\\n    [-0.032, 0xffff00],\\n    [0.032, 0x00ffff],\\n    [0.24, 0x0000ff],\\n    [0.8, 0x000080]\\n  ];\\n\\nconst viz = new ColorRampVisualizer(moistureRamps);\\n\\nfunction setup() {\\n  return {\\n    input: [\\"B8A\\", \\"B11\\", \\"SCL\\", \\"dataMask\\"],\\n    output: [\\n      { id: \\"default\\", bands: 4 },\\n      { id: \\"index\\", bands: 1, sampleType: \\"FLOAT32\\" },\\n      { id: \\"eobrowserStats\\", bands: 2, sampleType: \\"FLOAT32\\" },\\n      { id: \\"dataMask\\", bands: 1 },\\n    ],\\n  };\\n}\\n\\nfunction evaluatePixel(samples) {\\n  let val = index(samples.B8A, samples.B11);\\n  const indexVal = samples.dataMask === 1 ? val : NaN;\\n  return {\\n    default: [...viz.process(val), samples.dataMask],\\n    index: [indexVal],\\n    eobrowserStats: [val, isCloud(samples.SCL) ? 1 : 0],\\n    dataMask: [samples.dataMask],\\n  };\\n}\\n\\nfunction isCloud(scl) {\\n  if (scl == 3) { return false; }\\n  else if (scl == 9) { return true; }\\n  else if (scl == 8) { return true; }\\n  else if (scl == 7) { return false; }\\n  else if (scl == 10) { return true; }\\n  else if (scl == 11) { return false; }\\n  else if (scl == 1) { return false; }\\n  else if (scl == 2) { return false; }\\n  return false;\\n}`;
    const ndwiEvalscript = `//VERSION=3
     //ndwi
     const colorRamp1 = [
       [0, 0xFFFFFF],
       [1, 0x008000]
     ];
     const colorRamp2 = [
       [0, 0xFFFFFF],
       [1, 0x0000CC]
     ];
     
     let viz1 = new ColorRampVisualizer(colorRamp1);
     let viz2 = new ColorRampVisualizer(colorRamp2);
     
     function setup() {
       return {
         input: ["B03", "B08", "SCL", "dataMask"],
         output: [
           { id: "default", bands: 4 },
           { id: "index", bands: 1, sampleType: "FLOAT32" },
           { id: "eobrowserStats", bands: 2, sampleType: "FLOAT32" },
           { id: "dataMask", bands: 1 }
         ]
       };
     }
     
     function evaluatePixel(samples) {
       let val = index(samples.B03, samples.B08);
       let imgVals = null;
       const indexVal = samples.dataMask === 1 ? val : NaN;
       
       if (val < 0) {
         imgVals = [...viz1.process(-val), samples.dataMask];
       } else {
         imgVals = [...viz2.process(Math.sqrt(Math.sqrt(val))), samples.dataMask];
       }
       return {
         default: imgVals,
         index: [indexVal],
         eobrowserStats: [val, isCloud(samples.SCL) ? 1 : 0],
         dataMask: [samples.dataMask]
       };
     }
     
     function isCloud(scl) {
       if (scl == 3) return false;
       if (scl == 9) return true;
       if (scl == 8) return true;
       if (scl == 7) return false;
       if (scl == 10) return true;
       if (scl == 11) return false;
       if (scl == 1) return false;
       if (scl == 2) return false;
       return false;
     }`;
    const swirEvalscriptEscaped = `//VERSION=3\\nlet minVal = 0.0;\\nlet maxVal = 0.4;\\n\\nlet viz = new HighlightCompressVisualizer(minVal, maxVal);\\n\\nfunction setup() {\\n  return {\\n    input: [\\"B12\\", \\"B8A\\", \\"B04\\",\\"dataMask\\"],\\n    output: { bands: 4 }\\n  };\\n}\\n\\nfunction evaluatePixel(samples) {\\n    let val = [samples.B12, samples.B8A, samples.B04, samples.dataMask];\\n    return viz.processList(val);\\n}`;

    const evalscripts = {
      ndvi: ndviEvalscript,

      ndwi: ndwiEvalscript,

      swir: swirEvalscriptEscaped,

      moisture: moistureEvalscriptEscaped,
    };

    const tokenResponse = await fetch(
      'https://services.sentinel-hub.com/oauth/token',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: process.env.SENTINEL_CLIENT_ID || '',
          client_secret: process.env.SENTINEL_CLIENT_SECRET || '',
        }),
      },
    );

    return { tokenJson: await tokenResponse.json(), evalscripts };
  }
}
