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

  it('POST /api/qr returns a PNG data URL', () => {
    return request(app.getHttpServer())
      .post('/api/qr')
      .send({ content: 'https://example.com' })
      .expect(200)
      .expect((res) => {
        const body = res.body as { image?: unknown };
        expect(body.image).toEqual(
          expect.stringMatching(/^data:image\/png;base64,/),
        );
      });
  });

  it('POST /api/qr rejects empty content', () => {
    return request(app.getHttpServer())
      .post('/api/qr')
      .send({ content: '   ' })
      .expect(400);
  });

  it('POST /api/qr rejects a missing content field', () => {
    return request(app.getHttpServer()).post('/api/qr').send({}).expect(400);
  });
});
