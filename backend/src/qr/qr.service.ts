import { Injectable } from '@nestjs/common';
import qrcode from 'qrcode';

@Injectable()
export class QrService {
  toDataUrl(content: string): Promise<string> {
    return qrcode.toDataURL(content, { width: 300, margin: 1 });
  }
}
