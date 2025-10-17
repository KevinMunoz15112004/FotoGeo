import { Component } from '@angular/core';
import { FotoGeoService, FotoGeo } from '../services/foto-geo-service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage {

  fotoGeo?: FotoGeo;

  constructor(private fgService: FotoGeoService) { }

  async tomarFotoGeo() {
    try {
      this.fotoGeo = await this.fgService.takePhotoWithLocation()
    } catch (err) {
      console.error('Error al tomar foto con ubicación', err)
    }
  }
}
