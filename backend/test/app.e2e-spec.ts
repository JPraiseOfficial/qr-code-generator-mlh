import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { configureApp } from './../src/configure-app';

describe('QR API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('POST /api/qr returns a PNG payload by default', () => {
    return request(app.getHttpServer())
      .post('/api/qr')
      .send({ content: 'https://example.com' })
      .expect(200)
      .expect((res) => {
        const body = res.body as { format?: unknown; data?: unknown };
        expect(body.format).toBe('png');
        expect(body.data).toEqual(
          expect.stringMatching(/^data:image\/png;base64,/),
        );
      });
  });

  it('POST /api/qr returns SVG when format is svg', () => {
    return request(app.getHttpServer())
      .post('/api/qr')
      .send({
        content: 'https://example.com',
        format: 'svg',
        size: 300,
        margin: 2,
        errorCorrectionLevel: 'Q',
        darkColor: '#1a4332',
        lightColor: '#ffffff',
      })
      .expect(200)
      .expect((res) => {
        const body = res.body as { format?: unknown; data?: unknown };
        expect(body.format).toBe('svg');
        expect(body.data).toEqual(expect.stringContaining('<svg'));
      });
  });

  it('POST /api/qr rejects a size below 100', () => {
    return request(app.getHttpServer())
      .post('/api/qr')
      .send({ content: 'https://example.com', size: 50 })
      .expect(400);
  });

  it('POST /api/qr rejects empty content', () => {
    return request(app.getHttpServer())
      .post('/api/qr')
      .send({ content: '   ' })
      .expect(400);
  });
});
