import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import * as path from 'node:path';
import { randomUUID } from 'node:crypto';
@Injectable()
export class UploadService {
    private supabase: SupabaseClient | null = null;
    private readonly supabaseUrl: string;
    private readonly supabaseKey: string;
    private readonly bucketName: string;
    constructor(private readonly configService: ConfigService) {
        this.supabaseUrl = this.configService.get<string>('SUPABASE_URL') || '';
        this.supabaseKey = this.configService.get<string>('SUPABASE_KEY') || '';
        this.bucketName = this.configService.get<string>('SUPABASE_BUCKET') || 'recipe';
        if (this.supabaseUrl && this.supabaseKey) {
            this.supabase = createClient(this.supabaseUrl, this.supabaseKey);
        }
    }
    private getClient(): SupabaseClient {
        if (!this.supabase) {
            if (!this.supabaseUrl || !this.supabaseKey) {
                throw new BadRequestException(
                    'Konfigurasi Supabase belum lengkap. Pastikan SUPABASE_URL dan SUPABASE_KEY terisi di .env.',
                );
            }
            this.supabase = createClient(this.supabaseUrl, this.supabaseKey);
        }
        return this.supabase;
    }
    /**
    * Upload file ke Supabase bucket
    */
    async uploadFile(
        file: Express.Multer.File,
        folder: string = 'recipe',
    ): Promise<{ url: string; path: string }> {
        if (!file) {
            throw new BadRequestException('File tidak ditemukan atau belum dipilih');
        }
        const client = this.getClient();
        // Sanitasi nama file dan buat nama unik dengan timestamp & UUID
        const cleanOriginalName = (file.originalname || 'file').replace(/[^a-zA-Z0-9.-]/g, '_');
        const fileExt = path.extname(cleanOriginalName) || '';
        const baseName = path.basename(cleanOriginalName, fileExt);
        const uniqueName = `${Date.now()}-${randomUUID().slice(0, 8)}-${baseName}${fileExt}`;
        const fileName = folder ? `${folder}/${uniqueName}` : uniqueName;
        const { error } = await client.storage
            .from(this.bucketName)
            .upload(fileName, file.buffer, {
                contentType: file.mimetype,
                upsert: true,
            });
        if (error) {
            throw new BadRequestException(
                `Gagal mengunggah file ke Supabase: ${error.message}`,
            );
        }
        const { data: publicData } = client.storage
            .from(this.bucketName)
            .getPublicUrl(fileName);
        return {
            url: publicData.publicUrl,
            path: fileName,
        };
    }
    /**
    * Hapus file dari Supabase Storage
    */
    async deleteFile(filePathOrUrl: string): Promise<boolean> {
        if (!filePathOrUrl) return false;
        try {
            const client = this.getClient();
            let targetPath = filePathOrUrl;
            const marker = `/storage/v1/object/public/${this.bucketName}/`;
            if (filePathOrUrl.includes(marker)) {
                targetPath = filePathOrUrl.split(marker)[1];
            }
            await client.storage.from(this.bucketName).remove([targetPath]);
            return true;
        } catch (err) {
            return false;
        }
    }
}
