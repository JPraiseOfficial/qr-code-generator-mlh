import { Injectable } from '@nestjs/common';
import QRCode, { type QRCodeToDataURLOptions } from 'qrcode';
import { GenerateQrDto } from './dto/generate-qr.dto';

export type QrResult = {
  format: 'png' | 'svg';
  data: string;
};

@Injectable()
export class QrService {
  async generate(dto: GenerateQrDto): Promise<QrResult> {
    const format = dto.format ?? 'png';
    const options: QRCodeToDataURLOptions = {
      width: dto.size ?? 300,
      margin: dto.margin ?? 2,
      errorCorrectionLevel: dto.errorCorrectionLevel ?? 'M',
      color: {
        dark: dto.darkColor ?? '#000000',
        light: dto.lightColor ?? '#ffffff',
      },
    };

    if (format === 'svg') {
      const data = await QRCode.toString(dto.content, {
        type: 'svg',
        width: options.width,
        margin: options.margin,
        errorCorrectionLevel: options.errorCorrectionLevel,
        color: options.color,
      });
      return { format, data };
    }

    const data = await QRCode.toDataURL(dto.content, options);
    return { format, data };
  }
}
