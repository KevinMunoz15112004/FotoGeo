import { Injectable } from '@angular/core';
import { Camera, CameraResultType, CameraSource, Photo } from '@capacitor/camera';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Geolocation } from '@capacitor/geolocation';

export interface FotoGeo {
  imageWebPath: string;
  lat: number;
  lng: number;
  mapsLink: string;
  filename: string;
}

@Injectable({
  providedIn: 'root'
})
export class FotoGeoService {

  constructor() { }

  async takePhotoWithLocation(): Promise<FotoGeo> {
    const photo: Photo = await Camera.getPhoto({
      resultType: CameraResultType.Uri,
      source: CameraSource.Camera,
      quality: 90,
      allowEditing: false
    });

    const webPath = photo.webPath!;

    const pos = await Geolocation.getCurrentPosition()
    const lat = pos.coords.latitude
    const lng = pos.coords.longitude

    const mapsLink = `https://www.google.com/maps/@${lat},${lng}`

    const filename = new Date().getTime() + '.ttx'
    const textContent = `lat: ${lat}\nlng: ${lng}\nmapLink: ${mapsLink}\nphotoPath: ${webPath}`

    await Filesystem.writeFile({
      path: filename,
      data: textContent,
      directory: Directory.Data,
      encoding: Encoding.UTF8
    });

    return {
      imageWebPath: webPath,
      lat,
      lng,
      mapsLink,
      filename
    };
  }

  async readTextFile(filename: string): Promise<string> {
    const file = await Filesystem.readFile({
      path: filename,
      directory: Directory.Data,
      encoding: Encoding.UTF8
    });

    const data = file.data;
    if (typeof data === 'string') {
      return data;
    } else {
      return await this.blobToString(data)
    }
  }

  private blobToString(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject('No se pudo convertir blob a string')
        }
      };
      reader.onerror = () => reject(reader.error)
      reader.readAsText(blob)
    })
  }
}
