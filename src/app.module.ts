import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { PostModule } from './post/post.module';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UploadModule } from './upload/upload.module';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

@Module({
  imports: [
    AuthModule,
    UserModule,
    PostModule,
    UploadModule,
    ConfigModule.forRoot({
      isGlobal: true, // Torna o módulo disponível globalmente na aplicação{como o arquivo .env}
    }),
    ThrottlerModule.forRoot({
      //definir o número máximo de requisições e o tempo de bloqueio
      throttlers: [
        {
          ttl: 10000,
          limit: 10,
          blockDuration: 5000,
        },
      ],
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      //conexão com o banco de dados na nuvem
      synchronize: true,
      url: process.env.DATABASE_URL,
      // host: process.env.DB_HOST,
      // port: 5432,
      // username: process.env.DB_USERNAME,
      // password: process.env.DB_PASSWORD,
      // database: process.env.DB_DATABASE,
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      autoLoadEntities: false,
    }),
  ],
  controllers: [],
  providers: [
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    {
      provide: APP_GUARD, // Aplica o ThrottlerGuard globalmente na aplicação
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
