import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Req,
  UseGuards,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';

import { ImageService } from './images.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';


@Controller('images')
export class ImageController {
  constructor(private readonly imageService: ImageService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
      }),
    }),
  )
  async upload(@UploadedFile() file: Express.Multer.File, @Req() req) {
    return this.imageService.saveImage(file, req.user.id);
  }

  @Post(':id/transform')
  @UseGuards(JwtAuthGuard)
  async transform(@Param('id') id: string, @Body() body: any, @Req() req) {
    return this.imageService.applyTransformations(id, body, req.user.id);
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.imageService.getImage(id);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async list(@Req() req, @Body() body, @Param() params) {
    return this.imageService.listImages(req.user.id);
  }
}
