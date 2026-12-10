import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { CreateQrDto } from './dto/create-qr.dto';
import { QrService } from './qr.service';

@Controller('qr')
export class QrController {
  constructor(private readonly qrService: QrService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async create(@Body() dto: CreateQrDto): Promise<{ image: string }> {
    try {
      const image = await this.qrService.toDataUrl(dto.content);
      return { image };
    } catch {
      throw new BadRequestException(
        'Could not generate a QR code for that content.',
      );
    }
  }
}
