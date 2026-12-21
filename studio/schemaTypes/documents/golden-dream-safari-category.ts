import {defineArrayMember, defineField, defineType} from 'sanity'
import {safariCategories} from '../../../src/features/safari/catalog'

export const goldenDreamSafariCategory = defineType({
  name: 'goldenDreamSafariCategory',
  title: 'Safari category',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'slug', title: 'Website URL slug', type: 'slug', options: {source: 'title'}, validation: (rule) =>
      rule.required().custom((value) => !value?.current || safariCategories.some(({slug}) => slug === value.current) ||
        'Use one of the four approved category slugs.' )}),
    defineField({name: 'heading', title: 'Page heading (H1)', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'introduction', type: 'text', rows: 4, validation: (rule) => rule.required()}),
    defineField({name: 'body', title: 'Page content', type: 'array', of: [defineArrayMember({
      type: 'block',
      styles: [{title: 'Normal', value: 'normal'}, {title: 'Heading 2', value: 'h2'}, {title: 'Heading 3', value: 'h3'}],
    })]}),
    defineField({name: 'featuredImage', type: 'goldenDreamImage'}),
    defineField({name: 'faqs', title: 'Frequently asked questions', type: 'array', of: [defineArrayMember({type: 'itineraryFaq'})]}),
    defineField({name: 'trips', title: 'Related itineraries', type: 'array', of: [defineArrayMember({type: 'reference', weak: true, to: [{type: 'goldenDreamItinerary'}]})], validation: (rule) => rule.unique()}),
    defineField({name: 'relatedCategories', type: 'array', of: [defineArrayMember({type: 'reference', weak: true, to: [{type: 'goldenDreamSafariCategory'}]})], validation: (rule) => rule.unique()}),
    defineField({
      name: 'links',
      title: 'Internal links',
      type: 'array',
      of: [defineArrayMember({type: 'object', fields: [
        defineField({name: 'label', type: 'string', validation: (rule) => rule.required()}),
        defineField({name: 'href', title: 'Website path', type: 'string', validation: (rule) => rule.required().regex(/^\/(?!\/)[a-zA-Z0-9/?#%&=._-]*$/)}),
      ]})],
    }),
    defineField({name: 'cta', title: 'Enquiry button text', type: 'string'}),
    defineField({name: 'order', title: 'Display order', type: 'number', validation: (rule) => rule.integer().min(0)}),
    defineField({name: 'seo', type: 'websiteSeo'}),
  ],
  preview: {select: {title: 'title', subtitle: 'slug.current', media: 'featuredImage.image'}},
})
