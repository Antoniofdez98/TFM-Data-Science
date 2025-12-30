import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MongooseModule } from '@nestjs/mongoose';
import { HealthModule } from './modules/health/health.module';
import { UserModule } from './modules/user/user.module';
import { AuthModule } from './auth/auth.module';
import { ProjectModule } from './modules/project/project.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get('MYSQL_HOST', 'localhost'),
        port: configService.get('MYSQL_PORT', 3306),
        username: configService.get('MYSQL_USER', 'plataforma_user'),
        password: configService.get('MYSQL_PASSWORD', 'plataforma_pass'),
        database: configService.get('MYSQL_DATABASE', 'plataforma_db'),
        entities: [__dirname + '/modules/**/entities/*.typeorm.entity{.ts,.js}'],
        synchronize: true,
        logging: true,
      }),
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get(
          'MONGODB_URI',
          'mongodb://root:rootpassword@localhost:27017/plataforma_db?authSource=admin',
        ),
      }),
    }),
    HealthModule,
    UserModule,
    AuthModule,
    ProjectModule,
  ],
})
export class AppModule {}
