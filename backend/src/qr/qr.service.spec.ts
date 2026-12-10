import { QrService } from './qr.service';

describe('QrService', () => {
  const service = new QrService();

  it('returns a PNG data URL by default', async () => {
    const result = await service.generate({ content: 'https://example.com' });

    expect(result.format).toBe('png');
    expect(result.data.startsWith('data:image/png;base64,')).toBe(true);
  });

  it('returns SVG markup and passes color options through', async () => {
    const result = await service.generate({
      content: 'https://example.com',
      format: 'svg',
      darkColor: '#112233',
      lightColor: '#fefefe',
      size: 400,
      margin: 1,
      errorCorrectionLevel: 'H',
    });

    expect(result.format).toBe('svg');
    expect(result.data).toContain('<svg');
    expect(result.data.toLowerCase()).toContain('#112233');
  });
});
