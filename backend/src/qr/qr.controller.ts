import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { GenerateQrDto } from './dto/generate-qr.dto';
import { QrService } from './qr.service';

@Controller('qr')
export class QrController {
  constructor(private readonly qrService: QrService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async create(@Body() dto: GenerateQrDto) {
    try {
      return await this.qrService.generate(dto);
    } catch {
      throw new BadRequestException(
        'Could not generate a QR code for that content.',
      );
    }
  }
}
