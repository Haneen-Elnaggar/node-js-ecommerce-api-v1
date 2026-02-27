const asyncHandler = require("express-async-handler");
const ApiError = require("../utills/apiError");
const ApiFeatures = require('../utills/apiFeatures');

exports.deleteOne = (Model)=> asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const document = await Model.findByIdAndDelete(id);

  if (!document) {
    return next(new ApiError(`no document for this id ${id}`, 404));
  }
  // trigger remove event when delete document
  document.deleteOne();
  res.status(204).send();
});

exports.updateOne = (Model) => asyncHandler(async (req, res, next) => {
  const document = await Model.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true,}
  );

  if (!document) {
    return next(new ApiError(`no document for this id ${req.params.id}`, 404));
  }
  // trigger save event when update document
  document.save();
  res.status(200).json({ data: document });
});

exports.createOne = (Model)=> asyncHandler(async (req, res) => {
  const newDocument = await Model.create(req.body);
  res.status(201).json({ data: newDocument });
});

exports.getOne = (Model,populationOpt)=> asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  // 1)build query
  let query = Model.findById(id);
  if(populationOpt){
    query= query.populate(populationOpt)
  }
  // 2) excute query
  const document = await query
  if (!document) {
    return next(new ApiError(`no document for this id ${id}`, 404));
  }
  res.status(200).json({ data: document });
});

exports.getAll =(Model, modelName = '')=> asyncHandler(async (req, res) => {
  let filter ={}
  if(req.filterObj){
    filter = req.filterObj
  }

  const documentCounts = await Model.countDocuments();
  const apiFeatures = new ApiFeatures(Model.find(filter),req.query)
  .paginate(documentCounts)
  .filter()
  .search(modelName)
  .limitFields()
  .sort()

  const {mongooseQuery , paginationResult} = apiFeatures
  const documents = await mongooseQuery
  res.status(200).json({ results: documents.length,paginationResult, data: documents });
});
