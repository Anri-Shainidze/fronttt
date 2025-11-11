import { Injectable, NotFoundException, UseGuards } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Image } from './image.schema';
import sharp from 'sharp';
import * as path from 'path';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';


UseGuards(JwtAuthGuard);
@Injectable()
export class ImageService {
  constructor(@InjectModel(Image.name) private imageModel: Model<Image>) {}

  async saveImage(file: Express.Multer.File, userId: string) {
    const newImage = await this.imageModel.create({
      filename: file.filename,
      url: `/uploads/${file.filename}`,
      userId,
      metadata: {
        size: file.size,
        mimetype: file.mimetype,
      },
    });
    return newImage;
  }

  async applyTransformations(id: string, transformations: any, userId: string) {
    const image = await this.imageModel.findById(id);
    if (!image) throw new NotFoundException('Image not found');

    const inputPath = path.join(process.cwd(), 'uploads', image.filename);
    let outputFilename = `transformed-${Date.now()}-${image.filename}`;
    const outputPath = path.join(process.cwd(), 'uploads', outputFilename);

    let pipeline = sharp(inputPath);

    if (transformations.resize) {
      pipeline = pipeline.resize(
        transformations.resize.width,
        transformations.resize.height,
      );
    }
    if (transformations.rotate) {
      pipeline = pipeline.rotate(transformations.rotate);
    }
    if (transformations.filters?.grayscale) {
      pipeline = pipeline.grayscale();
    }
    if (transformations.filters?.sepia) {
      pipeline = pipeline.modulate({ saturation: 0.3 });
    }

    await pipeline.toFile(outputPath);

    const transformed = await this.imageModel.create({
      filename: outputFilename,
      url: `/uploads/${outputFilename}`,
      userId,
      metadata: transformations,
    });

    return transformed;
  }

  async getImage(id: string) {
    return this.imageModel.findById(id);
  }

  async listImages(userId: string, page = 1, limit = 10) {
    return this.imageModel
      .find({ userId })
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });
  }
}
