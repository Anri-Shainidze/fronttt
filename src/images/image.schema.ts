// src/images/image.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Image extends Document {
  @Prop()
  filename: string;

  @Prop()
  url: string;

  @Prop()
  userId: string;

  @Prop({ type: Object })
  metadata: Record<string, any>;
}

export const ImageSchema = SchemaFactory.createForClass(Image);
