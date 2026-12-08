import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ConfigModule } from '@nestjs/config';
import { RecipeModule } from './recipe/recipe.module.js';
import { IngredientsModule } from './ingredients/ingredients.module.js';
import { UploadModule } from './upload/upload.module.js';
import { SupabaseStorageModule } from './supabase-storage/supabase-storage.module.js';
import { BcryptModule } from './auth/bcrypt/bcrypt.module.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { ElectricityServiceModule } from './electricity-service/electricity-service.module.js';
import { ElectricityAccountModule } from './electricity-account/electricity-account.module.js';
import { BillingModule } from './billing/billing.module.js';
import { PaymentModule } from './payment/payment.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com
    ConfigModule.forRoot({ isGlobal: true }),
    ObserveModule.forRoot({
      appKey: 'YOUR_APP_KEY',
      appSecret: 'YOUR_APP_SECRET',
      serviceId: 'prisma-nest-js',
    }),
    PrismaModule,
    RecipeModule,
    IngredientsModule,
    UploadModule,
    SupabaseStorageModule,
    BcryptModule,
    UsersModule,
    AuthModule,
    ElectricityServiceModule,
    ElectricityAccountModule,
    BillingModule,
    PaymentModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
