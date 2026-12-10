import { QrService } from './qr.service';

describe('QrService', () => {
  it('returns a PNG data URL', async () => {
    const service = new QrService();
    const image = await service.toDataUrl('https://example.com');

    expect(image.startsWith('data:image/png;base64,')).toBe(true);
  });
});
