import {defineArrayMember, defineField, defineType} from 'sanity'
import {interests, months} from '../../../src/features/safari/catalog'

export const tripCatalogDetails = defineType({
  name: 'tripCatalogDetails',
  title: 'Safari category and filters',
  type: 'object',
  fields: [
    defineField({name: 'category', type: 'reference', weak: true, to: [{type: 'goldenDreamSafariCategory'}]}),
    defineField({name: 'months', title: 'Recommended travel months', type: 'array', of: [defineArrayMember({type: 'string'})], options: {list: [...months]}, validation: (rule) => rule.unique()}),
    defineField({name: 'accommodation', title: 'Accommodation levels', type: 'array', of: [defineArrayMember({type: 'string'})], options: {list: ['Camping', 'Mid-range lodge', 'Luxury']}, validation: (rule) => rule.unique()}),
    defineField({name: 'interests', type: 'array', of: [defineArrayMember({type: 'string'})], options: {list: [...interests]}, validation: (rule) => rule.unique()}),
    defineField({name: 'start', title: 'Start location', type: 'string'}),
    defineField({name: 'finish', title: 'Finish location', type: 'string'}),
    defineField({name: 'cta', title: 'Enquiry button text', type: 'string'}),
    defineField({name: 'ratesProposed', title: 'Prices awaiting confirmation', type: 'boolean', initialValue: false}),
  ],
})
