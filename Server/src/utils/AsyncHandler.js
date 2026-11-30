const asyncHandler = (requestHandler) => (req, res, next) =>
    Promise.resolve()
        .then(() => requestHandler(req, res, next))
        .catch(next);


export { asyncHandler };



// const asyncHandler = (requestHandler) => {
//     return (req, res, next) => {
//         Promise.resolve(requestHandler(req, res, next)).catch((error) => next(error))
//     }
// }