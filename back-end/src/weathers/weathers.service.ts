import { Injectable } from '@nestjs/common';
import { CreateWeatherDto } from './dto/create-weather.dto';
import { UpdateWeatherDto } from './dto/update-weather.dto';

@Injectable()
export class WeathersService {
  create(createWeatherDto: CreateWeatherDto) {
    return 'This action adds a new weather';
  }

  findAll() {
    return `This action returns all weathers`;
  }

  async findWeatherData(lat: number, lon: number, type: 'forecast' | 'day') {
    try {
      // if(!(req.body.type)){
      //     type = "day";
      // }else {
      //     type = req.body.type;
      // }
      let linkApi = '';
      if (type == 'forecast') {
        linkApi = process.env.URL_API_OPENWEATHER_FORECAST || '';
      }
      if (type == 'day') {
        linkApi = process.env.URL_API_OPENWEATHER || '';
      }

      if (linkApi != '') {
        //get from api and save in db
        const response = await fetch(
          `${linkApi}?lat=${lat}&lon=${lon}&units=metric&appid=${process.env.KEY_OPENWEATHER}`,
        );
        const data = await response.json();

        return data;
      }
    } catch (error) {
      return error;
    }
  }

  update(id: number, updateWeatherDto: UpdateWeatherDto) {
    return `This action updates a #${id} weather`;
  }

  remove(id: number) {
    return `This action removes a #${id} weather`;
  }
}
