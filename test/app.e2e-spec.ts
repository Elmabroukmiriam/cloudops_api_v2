import 'dotenv/config';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('Sécurité de l’API (e2e)', () => {
  let app: INestApplication<App>;
  let jwt: JwtService;

  const tokenFor = (role: string) =>
    jwt.signAsync({ sub: 1, email: 'test@test.com', role });

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
    jwt = app.get(JwtService, { strict: false });
  });

  afterAll(async () => {
    await app?.close();
  });

  it('401 sans token', () => {
    return request(app.getHttpServer()).get('/servers').expect(401);
  });

  it('403 pour un VIEWER sur la liste des utilisateurs', async () => {
    const token = await tokenFor('VIEWER');
    return request(app.getHttpServer())
      .get('/users')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);
  });

  it('200 pour un ADMIN', async () => {
    const token = await tokenFor('ADMIN');
    return request(app.getHttpServer())
      .get('/users')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
  });

  it('400 avec des données invalides', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'pas-un-email', password: '1' })
      .expect(400);
  });
});